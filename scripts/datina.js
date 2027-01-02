// datina.js es un script común, no una función que se llama a sí misma (plan técnico, fase 5, 24 de noviembre de 2026): así lo que declara
// queda a mano de las partes de cada página (scripts/partes/, que 03 pide solo en su página, antes de este archivo). Ninguno de sus nombres
// choca con los del navegador, D3, topojson, Leaflet ni MapLibre (se controló con Chrome al partirlo). Cada parte se anota en
// window.DATINA_PARTES y corre con parte() donde estaba su código, en el mismo orden de siempre. Sin la parte (no llegó), no corre nada
// En una página en inglés, después de cada parte corre lo suyo en inglés (enIngles, más abajo)
// después del inglés, lo que la parte dejó para cuando sus textos ya están en el idioma de la página (DATINA_DESPUES: el selector de países de
// Sector externo, que tiene que estar lleno antes de que se lea la vista de la dirección, más abajo)
const parte = nombre => { window.DATINA_PARTES?.[nombre]?.(); enIngles(nombre); window.DATINA_DESPUES?.[nombre]?.(); };
// Si el arranque se corta por un error (no llegó D3 o fichas.js, un dato roto), las fichas no pueden quedar invisibles: "listo", más
// abajo, las oculta hasta que las ve el observador del final de este archivo, que en ese caso nunca se arma (plan de estabilización, P0-1)
let arrancado = false;
// cuando la página se va a otra dirección (más abajo), el arranque se corta con este error, que no es una falla: no se anota en la consola
const SE_VA = new Error("datina: la página se va a otra dirección");
addEventListener("error", ev => { if (ev.error === SE_VA) { ev.preventDefault(); return; } if (!arrancado) document.querySelectorAll("article.ficha").forEach(f => f.classList.add("visto", "sin-entrada")); });
const D = window.DATINA;
/* Formas de carga (etapa 6). Si el código tardó en llegar, las fichas ya se ven con su silueta (datina.css las muestra a
   los 400 ms): las que están en pantalla se completan en su lugar, sin entrada propia. "listo" saca la disposición de carga
   antes de medir nada (por ejemplo el largo de los textos para "Ver más"). Desde acá, las fichas aparecen al llegar a la pantalla. */
document.querySelectorAll("article.ficha").forEach(f => {
  const r = f.getBoundingClientRect();
  if (r.height > 0 && r.bottom > 0 && r.top < innerHeight && +getComputedStyle(f).opacity > .01) f.classList.add("visto", "sin-entrada");
});
document.documentElement.classList.add("listo");

/* ---------- páginas: cada sección vive en su propio archivo (salud.html, politica.html) ----------
   Cada página trae solo el marcado de su sección. Lo que hace falta saber de las otras (títulos, fichas y en qué página
   está cada ancla) sale del índice del sitio, que arma el constructor desde la plantilla (D.indice). */
// El idioma de la página (edición en inglés, docs/roadmap/INGLES.md, 28 de noviembre de 2026): las páginas en inglés están en sitio/en/ con
// <html lang="en">, y todo lo que piden (datos/, banderas, mapas) está un nivel más arriba, en RAIZ. En castellano, RAIZ es "" y nada cambia.
// Va antes de loc, TX y LEAD, que se evalúan al cargar
const IDIOMA = document.documentElement.lang === "en" ? "en" : "es", RAIZ = IDIOMA === "en" ? "../" : "";
// Lo de cada página en inglés: su archivo de sitio/en/ (scripts/en/, que 03 pide antes de datina.js) anota en window.DATINA_EN, por momento
// del arranque, funciones que devuelven lo que cambia: "TX" y "CLAVE" reemplazan entradas de esos objetos justo antes de usarse, y el nombre
// de una parte corre después de esa parte (sus gráficos, en DIB). En castellano no hay nada anotado: no cambia nada
const enIngles = (momento, obj) => (window.DATINA_EN?.[momento] || []).forEach(f => { const r = f(); if (obj && r) Object.assign(obj, r); });
// los textos fijos de la interfaz que arma este archivo (el pie de cada ficha, "Ver tabla", los rótulos de los gráficos): en castellano, el
// mismo texto, y en inglés, el de EN.UI (scripts/en/nucleo.js). Uno que falta es un error: la página en inglés no muestra castellano sin
// avisar. Las frases con datos van en EN.f, y en castellano quedan como estaban
const tr = s => IDIOMA !== "en" ? s : window.EN?.UI?.[s] ?? enFalta(s);
const enFalta = s => { throw new Error(`datina, inglés: falta "${s}" en EN.UI (scripts/en/nucleo.js)`); };
const PAGINA = document.body.dataset.pagina || "inicio";
const TITULO_INICIAL = document.title;
// sección a la que pertenece la página: en un artículo es "articulos"
// en una pieza de Dato por dato con página propia (etapa 33), "dato-por-dato"
const SECCION = PAGINA.startsWith("a-") ? "articulos" : document.querySelector("section.pieza") ? "dato-por-dato" : PAGINA;
const SITIO = D.indice, UBIC = SITIO.ubic;
// F15 (plan de mejora, aprobado por el autor el 28 de octubre de 2026): la ficha sola, para insertarla en otro sitio (pagina.html?insertar#f-...).
// La página entera sigue en el documento (el resto del código la usa) y la hoja de estilos oculta todo lo que no lleva a la ficha. Los enlaces
// abren en la ventana de afuera. Las fichas de suicidio y la de muertes violentas no se insertan (las mismas de NOTA_A_LA_VISTA, más abajo)
const INSERTAR = (() => {
  if (!new URLSearchParams(location.search).has("insertar")) return null;
  const f = document.getElementById(location.hash.slice(1).split("?")[0]);
  if (!f || !f.matches("article.ficha") || ["f-muertes", "f-suicidio", "f-suicidio-prov", "f-edad"].includes(f.id)) return null;
  for (let a = f.parentElement; a && a !== document.documentElement; a = a.parentElement) a.classList.add("ins-camino");
  f.classList.add("ins-ficha"); document.documentElement.classList.add("insertar");
  document.head.insertAdjacentHTML("beforeend", '<base target="_top">');
  f.insertAdjacentHTML("beforeend", `<p class="ins-credito">De <a href="${location.origin + location.pathname}#${f.id}">Datina, las 24 Argentinas en números</a></p>`);
  return f;
})();
// página donde está un ancla (una ficha, una sección o un artículo)
const paginaDe = id => UBIC[id] || UBIC[(SITIO.alias || {})[id]];
// sin el .html desde el 16 de noviembre de 2026 (decisión del autor): Cloudflare Pages sirve trabajo.html en /trabajo, y así cada clic se ahorra
// la redirección. Las direcciones viejas con .html siguen andando
// en inglés (docs/roadmap/INGLES.md), una dirección relativa a una página que todavía no está en inglés lleva a la castellana (RAIZ): las
// que sí están las lista EN.paginas, que escribe 03 desde scripts/en/textos.json. En castellano, la misma dirección
const enlaceIdioma = u => IDIOMA !== "en" || /^(#|[a-z][\w+.-]*:|\/|\.\.\/)/i.test(u) ? u
  : EN.paginas.includes(u.replace(/^\.\//, "").split(/[?#/]/)[0] || "inicio") ? u : RAIZ + u;
const urlPagina = (p, resto = "") => enlaceIdioma((p === "inicio" ? "./" : p) + resto);
// enlace a una ficha (#f-empleo): si está en otra página, la dirección de esa página
const destinoDe = href => {
  const id = href.slice(1).split("?")[0], p = id && paginaDe(id);
  if (!p || p === PAGINA) return null;
  return urlPagina(p, p === id ? "" : "#" + id);
};
// Fichas unidas (plan de mejora, R7, 28 de octubre de 2026): la dirección de la ficha que se fue (energia.html#f-actividad) lleva a la que
// quedó, en esta página o en la suya. Si la que quedó tiene pestañas, se abre la que era de la ficha vieja (ABRIR_VIEJA, abajo)
let ANCLA_VIEJA = "";
const ABRIR_VIEJA = {};
{
  const h = location.hash.slice(1).split("?")[0], nueva = h && (SITIO.alias || {})[h];
  if (nueva) {
    const p = paginaDe(nueva);
    // en otra página: la dirección vieja viaja entera, y allá se cambia
    if (p && p !== PAGINA) { location.replace(urlPagina(p, location.search + location.hash)); throw SE_VA; }
    ANCLA_VIEJA = h;
    history.replaceState(history.state, "", location.pathname + location.search + "#" + nueva + location.hash.slice(1 + h.length));
    addEventListener("load", () => document.getElementById(nueva)?.scrollIntoView(), {once: true});
  }
}
// lo mismo con un enlace a la ficha vieja dentro de la misma página (un resultado del buscador, por ejemplo)
addEventListener("hashchange", () => {
  const h = location.hash.slice(1).split("?")[0], nueva = h && (SITIO.alias || {})[h];
  if (!nueva || paginaDe(nueva) !== PAGINA) return;
  history.replaceState(history.state, "", location.pathname + location.search + "#" + nueva + location.hash.slice(1 + h.length));
  ABRIR_VIEJA[h]?.();
  document.getElementById(nueva)?.scrollIntoView();
});
// Los enlaces de cuando todo estaba en una sola página (#f-empleo?prov=30, #salud, ?cx=, ?ix=) llevan a la página nueva
if (PAGINA === "inicio") {
  const q = new URLSearchParams(location.search), h = location.hash.slice(1).split("?")[0], p = h && paginaDe(h);
  const destino = h === "provincias" || (q.has("prov") && !h) ? "provincia"
    : p && p !== "inicio" ? p : q.has("cx") || q.has("cy") ? "cruces" : q.has("ix") ? "indice" : q.has("dx") ? "diagnostico" : null;
  if (destino) { location.replace(urlPagina(destino, location.search + (h === destino || h === "provincias" ? "" : location.hash))); throw SE_VA; }
} else {
  // y en cualquier página, un enlace a una ficha que pasó a otra página (energia.html#f-petroleo, de cuando Petróleo y gas estaba en
  // Energía) lleva a la página donde está ahora
  const h = location.hash.slice(1).split("?")[0], p = h && paginaDe(h);
  if (p && p !== PAGINA && p !== h) { location.replace(urlPagina(p, location.search + location.hash)); throw SE_VA; }
}
const R = D.resumen, T = D.datos, OC = R.ocde;
// Lo que ya viene escrito en el HTML no se vuelve a escribir (plan técnico, fase 5, 16 de noviembre de 2026). scripts/texto_en_html.mjs deja en
// data-pre la huella de lo que este archivo escribió en cada artículo y en las secciones de la página de cada provincia: si lo que se va a escribir
// tiene la misma huella, ya está. Reescribirlo hacía que el navegador contara el texto como pintado recién al correr datina.js (el elemento más
// grande, a los 5 o 6 segundos en un celular). La huella es FNV-1a de 32 bits, la misma que calcula texto_en_html.mjs: si no coincide, se escribe.
// Uso: yaEscrito(nota).innerHTML = "..." (la marca sirve una sola vez: lo que se escriba después, por ejemplo al cambiar de vista, se escribe)
const huellaHTML = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const yaEscrito = el => ({ set innerHTML(html) {
  const pre = el.dataset.pre; if (pre !== undefined) delete el.dataset.pre;
  if (!pre || pre !== huellaHTML(html)) el.innerHTML = html;
} });
// Elementos de una ficha que puede no estar en esta página: si falta, se usa uno suelto y esas líneas no tienen efecto
const $ = id => document.getElementById(id) || document.createElement("div");
// Las tablas más pesadas (elecciones, transferencias por provincia, pirámide y apoyo al gobierno) van en archivos aparte
// y se bajan recién cuando se dibuja una ficha que las usa, como la lista de legisladores
const DIFERIDAS = D.diferidas || {}, pedidas = {};
// las tablas diferidas llegan en columnas ({c: nombres, f: filas}, etapa 19): se vuelven a armar como objetos
const deColumnas = t => Array.isArray(t) ? t : t.f.map(r => Object.fromEntries(t.c.map((k, i) => [k, r[i]])));
// si la carga falla se olvida la promesa, así "Probá de nuevo" vuelve a pedir el archivo en lugar de repetir la falla (estabilización, P2-18)
const cargarTabla = n => T[n] ? Promise.resolve(T[n]) : (pedidas[n] ||= d3.json(`${RAIZ}datos/${n}.json?v=${DIFERIDAS[n]}`).then(t => (T[n] = deColumnas(t)),
  e => { delete pedidas[n]; throw e; }));
// "Ver tabla" de las fichas cuya tabla no está en T ni en DIFERIDAS (Fase 2, paso 5): cada una registra acá una función que devuelve, con
// una promesa, las filas de lo que muestra su gráfico en ese momento. Si la tabla está abierta y cambia lo elegido, su dibujo llama a
// refrescarTabla. Va acá arriba porque esas fichas se arman antes que el pie de las fichas
const TABLA_PROPIA = {};
// Las celdas con una imagen (Deportes, 18 de diciembre de 2026, pedido del autor: "mini caras de cada jugador que aparezca en una tabla"):
// id de la ficha -> {columna: (valor, fila) => html}. La función escapa el texto: lo que devuelve va tal cual a la celda
const CELDA_PROPIA = {};
const refrescarTabla = id => {
  const f = document.getElementById((SITIO.alias || {})[id] || id), caja = f?.querySelector(".tabla-datos");
  if (caja && TABLA_PROPIA[id] && vistaDe(f) === id) TABLA_PROPIA[id]().then(filas => { caja.innerHTML = tablaPropia(filas, id); }, () => {});
};
// en una ficha con vistas (R7), la ficha vieja de la pestaña a la vista (su "Ver tabla" es el de esa ficha), y si no, la ficha misma
const vistaDe = f => f.querySelector(".panel-pestana[data-vieja]:not([hidden])")?.dataset.vieja || f.id;
/* Mientras llegan los datos de un gráfico, el contenedor queda vacío y muestra la silueta de su forma (data-forma en la plantilla,
   dibujada por datina.css) con el alto que va a tener, así nada salta cuando llega. Los lectores de pantalla oyen "Cargando". */
const esperando = el => { el.innerHTML = `<span class="solo-lector">${tr("Cargando los datos")}</span>`; el.setAttribute("aria-busy", "true"); };
// un aviso para los lectores de pantalla, en la región #aviso de la plantilla (se vacía antes para que se anuncie aunque se repita)
const avisar = t => { const a = document.getElementById("aviso"); if (!a) return; a.textContent = ""; setTimeout(() => { a.textContent = t; }, 60); };
const sinDatos = (el, t) => { el.removeAttribute("aria-busy"); el.innerHTML = `<p class="nota">${t}</p>`; avisar(t); };
// Dibujo de una ficha que necesita tablas diferidas (lista fija o función que la devuelve): muestra la silueta mientras llegan y después dibuja
const conTablas = (g, nombres, dibujo) => a => {
  const faltan = (typeof nombres === "function" ? nombres() : nombres).filter(n => !T[n]);
  if (!faltan.length) return dibujo(a);
  const el = G(g); if (!el) return;
  if (!el.querySelector("svg")) esperando(el);
  Promise.all(faltan.map(cargarTabla)).then(() => {
    dibujo(a);
    // "Descargar imagen" se muestra solo si la ficha tiene un gráfico: ahora que está dibujado, se vuelve a mirar
    const f = el.closest(".ficha"), bi = f?.querySelector(".accion.imagen"); if (bi) bi.hidden = !fuenteImagen(f);
  }).catch(() => sinDatos(el, tr("No se pudieron cargar los datos. Probá recargar la página.")));
};
// en inglés, 1,234.5 (docs/roadmap/INGLES.md, regla 4): todo lo que formatea con loc cambia solo
const loc = d3.formatLocale(IDIOMA === "en" ? {decimal:".", thousands:",", grouping:[3], currency:["$",""]} : {decimal:",", thousands:".", grouping:[3], currency:["$",""]});
const n0 = loc.format(",.0f"), n1 = loc.format(",.1f"), n2 = loc.format(",.2f");
// sin el ",0" final ("2,0" y "2,00" dan "2"), con el decimal de cada idioma
const sin0 = s => s.replace(IDIOMA === "en" ? /\.0+$/ : /,0+$/, "");
// fuerza de una correlación: una sola escala para todo el sitio (plan de mejora, E5, 27 de octubre de 2026), la que ya usaban los artículos
// y el voto por provincia. Antes había cinco, y Cruces llamaba "fuerte" a un 0,52 que los artículos llamaban "moderada". Mide el valor que
// se muestra, con dos decimales y el mismo redondeo que n2: un 0,395 se ve "0,40" y es "moderada". Prueba: scripts/prueba_escala.mjs
const fuerza = r => { const a = Math.abs(Number(r.toFixed(2))); return a >= .6 ? "fuerte" : a >= .4 ? "moderada" : a >= .2 ? "débil" : "casi nula"; };
// la respuesta destacada de los artículos, con la misma escala (plan de mejora, E4, 28 de octubre de 2026): hasta entonces los cruces daban
// "Sí, en general" desde 0,40, la nafta desde 0,60 y el turismo pedía las dos relaciones. Con 24 casos, el azar llega a 0,41 una vez de 20
const RESP = {"fuerte": "Sí.", "moderada": "En parte.", "débil": "Apenas.", "casi nula": "No hay un patrón claro."};
const respuestaR = r => RESP[fuerza(r)];
// todo porcentaje pasa por acá: un decimal (dos con pct2) y sin el ",0" si es redondo, "10%" y no "10,0%" (pedido del autor del 2 de
// diciembre de 2026: "para todos y cada uno de los porcentajes")
const pct = v => sin0(n1(v)) + "%", pct2 = v => sin0(n2(v)) + "%";
const kbdF = v => v >= 10 ? n0(v) : n1(v);
// una cifra sobre otra, con un decimal y sin ",0": "2 veces", "2,3 veces"
const veces = (a, b) => sin0(n1(a / b));
// cuánto se aparta una provincia del país (etapa 21, como los perfiles del regulador de energía de Canadá): solo si llega a 1,5 veces o
// queda por debajo de la mitad, y solo para valores por habitante, tasas y porcentajes, nunca para variaciones con signo. Con soloDebajo
// (porcentajes que llegan a 100, como las cloacas), solo si queda muy por debajo
const vecesPais = (v, pais, soloDebajo) => {
  if (!(v >= 0 && pais > 0)) return "";
  const r = v / pais;
  return r >= 1.5 && !soloDebajo ? `${veces(v, pais)} veces el valor del país` : r < .1 ? "menos de la décima parte del valor del país"
    // entre la décima y la cuarta parte, la fracción más cercana (PENDIENTES.md, Territorio 14): 0,13 es la octava parte, no "menos de la cuarta"
    : r < .25 ? `alrededor de la ${["cuarta", "quinta", "sexta", "séptima", "octava", "novena", "décima"][Math.round(1 / r) - 4]} parte del valor del país`
    : r < .5 ? "menos de la mitad del valor del país" : "";
};
const conVeces = (v, pais) => { const t = vecesPais(v, pais); return t ? ` (${t})` : ""; };
// el puesto de una provincia contado desde el lado más cercano, sin decir si es bueno o malo (reescritura del 26 de octubre de 2026):
// "La 3.ª cifra más baja de las 24 jurisdicciones" en lugar de "Posición 22 de 24, de mayor a menor". Lo usan el perfil, "En cifras"
// con una provincia elegida y la tarjeta del mapa de la portada
const puestoTxt = (orden, n, que = n < 24 ? "jurisdicciones con dato" : "jurisdicciones") => IDIOMA === "en" ? EN.f.puestoTxt(orden, n) : `${orden === 1 ? "La cifra más alta" : orden === n ? "La cifra más baja"
  : orden <= n / 2 ? `La ${orden}.ª cifra más alta` : `La ${n - orden + 1}.ª cifra más baja`} de las ${n} ${que}`;
// de noche, el celeste de una serie es más lleno que el de la interfaz: el celeste fuerte, que de día es oscuro, de noche es claro, y los dos juntos no se distinguían
const css = k => k === "--celeste" && DE_NOCHE ? tono("#74ACDF", "junto") : getComputedStyle(document.documentElement).getPropertyValue(k).trim();
/* Modo nocturno (28 de diciembre de 2026, en preparación): nada pone todavía data-tema="noche" en <html>, así que tono() devuelve el mismo color y el
   sitio se ve igual. Todo color escrito a mano en el código pasa por acá, una sola vez y donde está escrito, con su papel:
     tono("#2C74B5")            una categoría, una serie o un paso de una escala. Las escalas van al revés: el valor más alto es el más claro
     tono("#74ACDF", "junto")   lo mismo, en una leyenda donde también está el azul (#2C74B5), que de noche se le parece demasiado
     tono("#fff", "fondo")      un separador, un círculo hueco o un lugar sin dato: de noche, el fondo de la tarjeta
     tono(c, "fuerza")          una fuerza política: conserva su color, y solo se aclara si no llega a 3 a 1 sobre la tarjeta
     tono(c, "rampa", t)        el mapa de una fuerza: de su color a 3 a 1 (t = 0) al más claro (t = 1)
   La tinta escrita encima de un color no pasa por acá: sale de tintaSobre(). Cada color de la tabla llega a 3 a 1 sobre la tarjeta, salvo el
   relleno de las concesiones de petróleo. Un color sin fila en la tabla se aclara solo. Se lee al dibujar o al cargar, como css(): al cambiar
   de tema hay que volver a cargar la página. mesas.js y rutas.js, que se cargan antes, la buscan en window al dibujar */
const NOCHE_TONOS = {
  tarjeta: "#1A1D20",
  serie: {
    "#EEF5FC": "#366D9A", "#D2E4F5": "#427FB0", "#C9DDF1": "#427FB0", "#C6DCF1": "#427FB0", "#BBD6EF": "#427FB0", "#B9D3EC": "#427FB0",
    "#A9CBEA": "#4E8EC2", "#7FB0DD": "#659ED0", "#7DAEDD": "#659ED0", "#74ACDF": "#74ACDF", "#4C8DCA": "#7AB0E0", "#3F86C6": "#7AB0E0",
    "#2C74B5": "#8FC1EC", "#1F5E97": "#CBE4F9", "#0F3D66": "#F0F8FF", "#0B2F52": "#F0F8FF",
    "#F6B40E": "#F6B40E", "#FAD375": "#B3831A", "#B27A00": "#B27A00", "#F0A35A": "#B9743C", "#85340A": "#C8683A",
    "#C8102E": "#FF7B86", "#D9453B": "#E5574C", "#7A1F2B": "#B76A78", "#7A4FA0": "#A985CC", "#3E8E5A": "#3E8E5A", "#5E9E6E": "#5E9E6E",
    "#2C7A5B": "#5CB58F", "#C0504D": "#EE857F", "#E3A92B": "#E3A92B",
    "#18212B": "#E9EBEE", "#6F7A86": "#8D97A2", "#8C9AAB": "#8C9AAB", "#98A2AE": "#98A2AE", "#C3CAD2": "#7E8791", "#C9CFD6": "#7E8791", "#E4E9EF": "#676E76",
    "#F4F1EA": "#676B70", "#EEF1F4": "#676B70", "#9CC4EA": "#6F95B8", "#DCE8F4": "#2A3036", "#9DB9D6": "#5A6B7B"
  },
  junto: {"#74ACDF": "#4F8DC4", "#A9CBEA": "#366D9A", "#C6DCF1": "#366D9A"},
};
const DE_NOCHE = document.documentElement.dataset.tema === "noche";
// donde lo que no es la provincia elegida se ve al 45%, el celeste más lleno de las series se perdería en el fondo oscuro
// y ahí lo atenuado se atenúa menos: con la opacidad de día, sus textos no llegaban a 4,5 a 1 sobre el fondo oscuro
const ATENUADO = dia => DE_NOCHE ? .72 : dia;
const CELESTE_TENUE = () => DE_NOCHE ? tono("#74ACDF") : css("--celeste");
function tono(color, papel = "serie", t = 0) {
  if (document.documentElement.dataset.tema !== "noche") return color;
  if (papel === "fondo") return NOCHE_TONOS.tarjeta;
  const c = color.toUpperCase(), fila = papel === "junto" && NOCHE_TONOS.junto[c] || (papel === "serie" || papel === "junto") && NOCHE_TONOS.serie[c];
  if (fila) return fila;
  const canales = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lum = v => v.map(x => x / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4).reduce((s, x, i) => s + x * [.2126, .7152, .0722][i], 0);
  const mezcla = (a, b, k) => a.map((x, i) => Math.round(x + (b[i] - x) * k)), base = canales(c), piso = lum(canales(NOCHE_TONOS.tarjeta)) + .05;
  const contraste = v => (lum(v) + .05) / piso;
  if (papel !== "rampa" && contraste(base) >= 3) return color;  // tal cual está escrito: hay código que lo compara
  // el mismo color, más claro o más oscuro, hasta el contraste pedido
  const hasta = meta => {
    const claro = contraste(base) < meta, punta = claro ? [255, 255, 255] : [0, 0, 0];
    let k = 0;
    if (claro) while (contraste(mezcla(base, punta, k)) < meta) k += .01; else while (contraste(mezcla(base, punta, k + .01)) >= meta) k += .01;
    return mezcla(base, punta, k);
  };
  const v = papel === "rampa" ? mezcla(hasta(3), contraste(base) < 7 ? hasta(7) : base, t) : hasta(3);
  return "#" + v.map(x => x.toString(16).padStart(2, "0")).join("");
}
const tip = document.getElementById("tip");
/* Cortes de línea: una palabra sola en la última línea ("cada / año") queda fea. Además de text-wrap en el CSS, que no todos
   los navegadores tienen, se unen con un espacio que no se corta las dos últimas palabras de cada texto y las palabras
   cortas que las preceden ("en el hogar", "una solución"), sin armar grupos de más de 16 caracteres. */
const NBSP = "\u00A0";
function sinViuda(t) {
  const p = t.split(" ");
  if (p.length < 4) return t;
  let i = p.length - 2, grupo = p[i] + NBSP + p[i + 1];
  if (grupo.length > 16) return t;
  while (i > 1 && p[i - 1].length <= 3 && grupo.length + p[i - 1].length < 16) { i--; grupo = p[i] + NBSP + grupo; }
  return [...p.slice(0, i), grupo].join(" ");
}
const CON_TEXTO = "p, li, dd, dt, h1, h2, h3, h4, b, small, .c-txt";
const atarTexto = el => {
  if (!el.matches?.(CON_TEXTO) || el.closest("svg")) return;
  const n = el.lastChild;
  if (n?.nodeType === 3) { const t = sinViuda(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; }
};
const atar = raiz => { atarTexto(raiz); raiz.querySelectorAll?.(CON_TEXTO).forEach(atarTexto); };
// los textos que se escriben después (al elegir una provincia, al cambiar de vista o en las preguntas que rotan) también
const vigiaTextos = new MutationObserver(ms => ms.forEach(m => {
  if (m.type === "characterData") { if (m.target.parentElement) atarTexto(m.target.parentElement); return; }
  if (m.target.closest?.("svg")) return;
  atarTexto(m.target); m.addedNodes.forEach(n => { if (n.nodeType === 1) atar(n); });
}));
// Íconos isométricos propios (scripts/iconos_isometricos.py), los inserta el constructor desde datos/manual/iconos_iso.
// Cada uno tiene su tono (azul, hondo u oro) y el CSS decide los colores según dónde va.
const ICONOS = /*ICONOS*/{};
const icono = (n, cls = "") => ICONOS[n] ? `<svg class="iso tono-${ICONOS[n].t} ${cls}" viewBox="0 0 120 120" aria-hidden="true" focusable="false">${ICONOS[n].d}</svg>` : "";
document.querySelectorAll("[data-icono]").forEach(el => { el.innerHTML = icono(el.dataset.icono); });
// el correo de Contacto (14 de noviembre de 2026): viene al revés en data-correo, así los robots que juntan correos de las páginas no lo leen
document.querySelectorAll("a[data-correo]").forEach(a => { const c = [...a.dataset.correo].reverse().join(""); a.href = "mailto:" + c; a.textContent = c; });
// Contacto (4 de diciembre de 2026, decisión del autor): un solo dato obligatorio, el mensaje, que sale por /api/contacto (functions/_contacto/). El
// 25 de noviembre abría el programa de correo de quien escribe y fallaba en las computadoras sin uno configurado: ahora eso queda de respaldo, si la
// función no está configurada (503) o no contesta, con el mensaje armado y la opción de copiarlo. «Avisar de un error» (pie de cada ficha) llega acá con
// ?ficha=f-...&p=la pregunta de la ficha
const formCorreo = document.getElementById("form-correo");
if (formCorreo) {
  const dir = [...formCorreo.dataset.correo].reverse().join(""), respaldo = formCorreo.querySelector(".form-respaldo");
  const aviso = formCorreo.querySelector(".form-ficha"), estado = formCorreo.querySelector(".form-estado"), boton = formCorreo.querySelector("button[type=submit]");
  const gracias = document.getElementById("correo-gracias"), t0 = Date.now();
  const q = new URLSearchParams(location.search);
  const ficha = /^f-[\w-]{1,100}$/.test(q.get("ficha") || "") ? q.get("ficha") : "", pregunta = ficha ? (q.get("p") || "").slice(0, 300) : "";
  if (ficha) { aviso.textContent = `${tr("Avisás de un error en esta ficha:")} ${pregunta || ficha}`; aviso.hidden = false; }
  const campo = n => String(new FormData(formCorreo).get(n) || "").trim();
  const armar = () => {
    const nom = campo("nombre").replace(/\s+/g, " ");
    // el correo va al pie del mensaje: es el que pone quien escribe, aunque mande el mensaje desde otra cuenta
    return {asunto: ficha ? `${tr("Error en un dato:")} ${pregunta || ficha}` : `${tr("Contacto desde Datina")}${nom ? ": " + nom : ""}`,
      cuerpo: [ficha ? `${tr("Ficha:")} ${ficha}` : "", campo("mensaje"), "", nom, campo("correo")].filter((x, i) => x || i === 2).join("\n").trim()};
  };
  const aMano = () => {
    const {asunto, cuerpo} = armar();
    estado.textContent = "";
    location.href = `mailto:${dir}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
    respaldo.hidden = false;
  };
  const ERRORES = {mensaje_corto: tr("El mensaje es muy corto: contanos un poco más."), mensaje_largo: tr("El mensaje es demasiado largo."),
    correo: tr("Revisá el correo: no parece una dirección."), demasiado_rapido: tr("Esperá un instante y tocá Enviar de nuevo.")};
  formCorreo.hidden = false;
  formCorreo.addEventListener("submit", async ev => {
    ev.preventDefault();
    boton.disabled = true; estado.textContent = tr("Enviando…");
    try {
      const r = await fetch("/api/contacto", {method: "POST", headers: {"Content-Type": "application/json"},
        body: JSON.stringify({mensaje: campo("mensaje"), correo: campo("correo"), nombre: campo("nombre"), ficha, pregunta, web: campo("web"), t: t0})});
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) { formCorreo.hidden = true; gracias.hidden = false; gracias.tabIndex = -1; gracias.focus(); }
      else if (r.status === 400 && ERRORES[j.error]) { estado.textContent = ERRORES[j.error]; boton.disabled = false; }
      else { aMano(); boton.disabled = false; }
    } catch { aMano(); boton.disabled = false; }
  });
  formCorreo.querySelector("[data-copiar]").addEventListener("click", async ev => {
    const {asunto, cuerpo} = armar(), b = ev.currentTarget;
    try { await navigator.clipboard.writeText(`${tr("Para:")} ${dir}\n${tr("Asunto:")} ${asunto}\n\n${cuerpo}`); b.textContent = tr("Mensaje copiado"); }
    catch { b.textContent = tr("No se pudo copiar"); }
  });
} else {
  // «Avisar de un error» en el pie de cada ficha (4 de diciembre de 2026): lleva a Contacto con la ficha ya identificada
  document.querySelectorAll("article.ficha[id] .pie").forEach(pie => {
    const f = pie.closest("article.ficha"), tit = (f.querySelector("h2")?.textContent || "").trim().slice(0, 200), a = document.createElement("a");
    a.className = "aviso-error"; a.href = `/${IDIOMA === "en" ? "en/" : ""}contacto?ficha=${encodeURIComponent(f.id)}&p=${encodeURIComponent(tit)}`; a.textContent = tr("Avisar de un error");
    pie.appendChild(a);
  });
}

/* ---------- Sol de Mayo ---------- */
(function sol() {
  const NS = "http://www.w3.org/2000/svg", cont = document.getElementById("sol-rayos");
  if (!cont) return;
  const pt = ([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`;
  const recto = "M-4.4,-27 L0,-95 L4.4,-27 Z";
  // rayo flamígero: una onda que se afina hacia la punta
  const izq = [], der = [];
  for (let k = 0; k <= 30; k++) {
    const t = k / 30, yy = -(27 + t * 60), c = 5.4 * Math.sin(t * Math.PI * 2.4) * (.3 + .7 * t);
    const hw = 4.3 * Math.pow(1 - t, .9) + .2;
    izq.push([c - hw, yy]); der.push([c + hw, yy]);
  }
  const flama = "M" + izq.map(pt).join("L") + "L" + der.reverse().map(pt).join("L") + "Z";
  for (let i = 0; i < 32; i++) {
    const g = document.createElementNS(NS, "g"); g.setAttribute("transform", `rotate(${i * 11.25})`);
    const n = document.createElementNS(NS, "g"); n.setAttribute("class", "nace"); n.style.setProperty("--i", i);
    const p = document.createElementNS(NS, "path");
    p.setAttribute("class", i % 2 ? "rayo flama" : "rayo"); p.setAttribute("d", i % 2 ? flama : recto);
    if (i % 2) p.style.setProperty("--i", i);
    n.appendChild(p); g.appendChild(n); cont.appendChild(g);
  }
  // ráfaga de líneas finas, como en un grabado: largos irregulares pero fijos
  const rafaga = document.getElementById("sol-rafaga");
  for (let i = 0; i < 144; i++) {
    const a = i * 2.5 * Math.PI / 180, largo = 104 + 22 * Math.abs(Math.sin(i * 12.9898) * 1.7 % 1);
    const l = document.createElementNS(NS, "line");
    l.setAttribute("x1", (Math.cos(a) * 36).toFixed(2)); l.setAttribute("y1", (Math.sin(a) * 36).toFixed(2));
    l.setAttribute("x2", (Math.cos(a) * largo).toFixed(2)); l.setAttribute("y2", (Math.sin(a) * largo).toFixed(2));
    rafaga.appendChild(l);
  }
  const svg = document.getElementById("sol");
  new IntersectionObserver(es => es.forEach(en => svg.classList.toggle("quieto", !en.isIntersecting))).observe(svg);
})();

/* ---------- textos ---------- */
const nv = R.nuevos;
const au = R.autos, cu = R.curiosidades, pe = R.pesca, vpq = R.visitas_parque;
// soja por departamento (tanda 3 del plan de mejora, 28 de octubre de 2026)
const SJ = R.soja;
// dengue y vacuna triple viral (plan de mejora, sección 10, 28 de octubre de 2026)
const DG = R.dengue, VC = R.vacunas;
// los casos cada 100.000 habitantes: sin decimales desde 10 y con uno debajo (en las temporadas con pocos casos casi todas dan menos de 1)
const fDg = v => v >= 10 ? n0(v) : n1(v);
// La "y" pasa a "e" delante de una palabra que empieza con el sonido de la i ("Misiones e Iguazú", "e INDEC"), salvo si la i forma
// un diptongo ("agua y hielo"). yE(s) devuelve la conjunción con la palabra, sin mirar las etiquetas ni los signos del principio.
const yE = s => (/^(h?[ií](?![aeiouáéíóú])|ypf\b)/i.test(String(s).replace(/<[^>]*>/g, "").replace(/^[^\p{L}\d]+/u, "")) ? "e " : "y ") + s;
const lista = xs => xs.length > 1 ? xs.slice(0, -1).join(", ") + " " + yE(xs[xs.length - 1]) : xs.join("");
const grados = v => (v > 0 ? "+" : "") + n2(v) + " °C";
const e = R.energia, nac = R.nacimientos, s = R.suicidio, em = R.empleo, mo = R.mortalidad, su = R.sube,
  pz = R.pisa, es = R.escolarizacion, ap = R.aprender, nt = R.naturaleza, tu = R.turismo, ANT = R.antartida, dpt = R.deportes;
const movio = v => `${v < 0 ? "bajaron" : "subieron"} ${pct(Math.abs(v))}`;
const cambio = v => v === 0 ? "no cambió" : `${v < 0 ? "bajó" : "subió"} ${Math.abs(v)} ${Math.abs(v) === 1 ? "punto" : "puntos"}`;
const MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const signo = v => v < 0 ? `cayó ${pct(Math.abs(v))}` : `creció ${pct(v)}`;
const enLoQueVa = (o, ultimo, que, sube, baja) => o && o.anio > ultimo
  ? ` Entre enero y ${MESES[o.mes - 1]} de ${o.anio}, ${que} ${o.var >= 0 ? sube : baja} ${pct(Math.abs(o.var))} respecto de los mismos meses de ${o.anio - 1}.` : "";
const EV = R.envejecimiento, PPY = R.poblacion_proy, CM = R.causas_muerte, SX = R.externo, TRN = R.transito, PNZ = R.pobreza_ninez, MJC = R.mujeres_congreso, ENR = R.tarifa_luz;
// chicos de 5 a 14 años por provincia (3 de noviembre de 2026), de las proyecciones del INDEC
const ESC = R.chicos_escuela;
// sector externo: una fecha del BCRA (dd/mm/aaaa) y un mes (aaaa-mm) dichos en palabras, un trimestre (2T2026) y un saldo con su sentido
const fLarga = f => `${+f.slice(0, 2)} de ${MESES[+f.slice(3, 5) - 1]} de ${f.slice(6)}`;
// F2 (plan de mejora, 31 de octubre de 2026): la cita de una ficha, "Datina (año). Pregunta. Con datos de fuente. Dirección. Consultado el
// día.", con el año y el día de la consulta. La fuente sale del pie, sin "Fuente:", sin "Se actualiza…" y sin los enlaces que se le suman
function citaFicha(f, url) {
  const hoy = new Date(), t = (f.querySelector("h2, h3")?.textContent || "").trim();
  const txt = f.querySelector(".pie > span")?.firstChild?.textContent || "";
  if (IDIOMA === "en") return EN.f.cita(t, txt, url, hoy);
  const fuente = txt.replace(/^\s*Fuentes?:\s*/, "").replace(/\s*Se actualiza[^.]*\.?\s*$/, "").trim().replace(/\.$/, "");
  return `Datina (${hoy.getFullYear()}). ${t}${/[?!.]$/.test(t) ? "" : "."} ${fuente ? `Con datos de ${fuente}. ` : ""}${url}. ` +
    `Consultado el ${hoy.getDate()} de ${MESES[hoy.getMonth()]} de ${hoy.getFullYear()}.`;
}
const trimTx = t => `${["primer", "segundo", "tercer", "cuarto"][+t[0] - 1]} trimestre de ${t.slice(2)}`;
const saldoTx = v => v >= 0 ? `${n0(v)} millones a favor` : `${n0(-v)} millones en contra`;
const subioBajo = (v, m, f) => `${v >= 0 ? m : f} ${pct(Math.abs(v))}`;
// causas de muerte: cada grupo dicho dentro de una oración, y los grupos con causa definida de más a menos frecuente en el país
const CM_FRASE = {circulatorias: "las enfermedades del corazón y la circulación", tumores: "los tumores", respiratorias: "las enfermedades respiratorias",
  infecciosas: "las enfermedades infecciosas y parasitarias", covid: "el COVID-19", endocrinas: "la diabetes y otras enfermedades endocrinas y metabólicas",
  digestivas: "las enfermedades digestivas", externas: "las causas externas"};
const CMG = CM.grupos.filter(g => CM_FRASE[g.k]).sort((a, b) => b.pct - a.pct);
/* El capítulo "De qué se muere" de Salud (7 de diciembre de 2026, docs/roadmap/CAUSAS_MUERTE.md): el resumen de sus fichas nuevas y los textos
   que escriben también sus dibujos al elegir otro sexo, otra edad u otra vista (scripts/partes/salud.js), así el texto que queda escrito en el
   HTML y el que se escribe al cambiar algo salen de la misma función. Van acá porque TX los usa al cargar */
const DM = CM.dm, DMH = DM.hist;
// una lista con comas y la "y" (o "e") antes del último: listaY se define más abajo, después de TX
const dmListaY = arr => arr.length > 1 ? arr.slice(0, -1).join(", ") + " " + yE(arr[arr.length - 1]) : arr[0];
// el nombre de una causa dentro de una frase: en minúscula salvo las siglas y los nombres propios, y sin el detalle de las causas externas
const dmMin = l => (/^(EPOC|COVID|VIH|Chagas|Alzheimer|Parkinson)/.test(l) ? l : l[0].toLowerCase() + l.slice(1)).replace(/: .+$/, "");
// las causas más frecuentes de un sexo y una edad: el total de muertes, quiénes ("personas", "mujeres de 65 a 79 años"), las tres primeras
// de la lista y la parte con causa poco precisa, que no entra en ella
const dmRanking = (tot, quien, top, poco) => `En ${DM.ult} murieron ${n0(tot)} ${quien} en el país. Las causas más frecuentes fueron ` +
  dmListaY(top.slice(0, 3).map(c => `${dmMin(c.lab)} (${pct(c.pct)})`)) + `. El ${pct(poco)} de esas muertes se registró con una causa poco precisa, ` +
  `como un paro cardíaco, una insuficiencia cardíaca o respiratoria, una sepsis o una causa desconocida, y no entra en la lista: si esas muertes ` +
  `tuvieran su causa bien registrada, el orden podría cambiar.`;
// el grupo de causas cuya tasa ajustada más bajó (o más subió) desde el primer año, sin las mal definidas ni "otras"
const dmCambio = sube => Object.keys(CM_FRASE).filter(k => DM.grupos_1979[k]).reduce((a, k) => {
  const d = DM.grupos_ult[k].tasa - DM.grupos_1979[k].tasa; return (sube ? d > a.d : d < a.d) ? {k, d} : a; }, {k: null, d: 0}).k;
const DM_BAJA = dmCambio(false), DM_SUBE = dmCambio(true);
// los grupos con más muertes en el último año, para el texto en porcentajes
const DM_TOP_G = Object.keys(CM_FRASE).filter(k => DM.grupos_1979[k]).sort((a, b) => DM.grupos_ult[b].pct - DM.grupos_ult[a].pct).slice(0, 3);
// la causa más frecuente de cada edad, en tramos de edades seguidas con la misma causa
const dmEdadFrase = e => e.startsWith("Menores") ? "entre los menores de un año" : e.endsWith("más") ? `a partir de los ${e.match(/\d+/)[0]} años`
  : `entre los ${e.match(/\d+/g)[0]} y los ${e.match(/\d+/g)[1]} años`;
const dmEdades = () => {
  const seg = [];
  Object.entries(DM.edades).forEach(([e, v]) => { const u = seg[seg.length - 1]; if (u && u.lab === v.principal) u.eds.push([e, v.pct]); else seg.push({lab: v.principal, eds: [[e, v.pct]]}); });
  const n = e => (e.match(/\d+/g) || []).map(Number);
  const rango = s => { const a = s.eds[0][0], z = s.eds[s.eds.length - 1][0];
    if (a.startsWith("Menores")) return s.eds.length === 1 ? "Entre los menores de un año" : `Hasta los ${n(z)[1]} años`;
    if (z.endsWith("más")) return `Desde los ${n(a)[0]} años`;
    return `De ${n(a)[0]} a ${n(z)[1]} años`; };
  // "Entre los menores de un año, es la de afecciones del período perinatal (...). De 1 a 54 años, la de causas externas, que llega..."
  return `La causa más frecuente cambia con la edad (muertes de ${DM.tri_desde} a ${DM.ult}). ` + seg.map((s, i) => {
    const m = s.eds.reduce((x, y) => y[1] > x[1] ? y : x);
    return `${rango(s)}, ${i ? "" : "es "}la de ${dmMin(s.lab)}` + (s.eds.length > 1 ? `, que llega al ${pct(m[1])} de las muertes ${dmEdadFrase(m[0])}.` : ` (${pct(m[1])} de las muertes).`);
  }).join(" ");
};
// columnas de maternidad adolescente por provincia: llevan el primer y el último año de la DEIS (pct_2012, pct_2024...)
const ADO_INI = "pct_" + nac.anio_ini, ADO_ULT = "pct_" + nac.anio_ult;
const PI = R.piramide, JU = R.jubilaciones, HB = R.haberes, PIN = R.pensiones_invalidez, AU = R.auh, DS = R.desempleo;
const EM = R.empresas, EMR = R.empleadores;
// en cuántas jurisdicciones bajó y subió la cantidad de empleadores, y dónde casi no cambió (con tres o menos, por su nombre)
const emrDonde = () => {
  const en = (verbo, xs) => xs.length ? [`${verbo} en ${xs.length === 24 ? "las 24 jurisdicciones" : xs.length > 3 ? `${xs.length} de las 24 jurisdicciones` : lista(xs)}`] : [];
  return lista([...en("bajó", EMR.bajan), ...en("subió", EMR.suben), ...en("casi no cambió", EMR.iguales)]);
};
// Petróleo y gas, y construcción y vivienda (etapa 18): resúmenes, ayudas y los textos que cambian con la vista de cada ficha
// (el de la vista inicial va en TX, así se ve antes de que se dibuje el gráfico)
const PG = R.petroleo, CN = R.construccion, VV = CN.viv;
const CB = R.combustibles;  // precios de los combustibles en el surtidor (etapa 21)
// salarios, salario docente, inversión en educación y seguridad (etapa 23)
const SA = R.salarios, DC = R.docentes, IE = R.inversion_edu, SG = R.seguridad;
// Economía y precios (etapa 25): la inflación, las canastas, los salarios y la actividad, todo del INDEC
const ESM = R.economia.salario_minimo;
const EIP = R.economia.ipc, ECB = R.economia.canasta, ESR = R.economia.salarios, EMA = R.economia.actividad, ESU = R.economia.super;
// qué le vende y qué le compra la Argentina a cada país, y cuánto vale el kilo (4 de noviembre de 2026)
const SQ = R.externo.socios_rubro, VK = R.externo.valor_kilo;
const SQ_RUB = [{k: "pp", lab: "Productos primarios", corto: "primarios"}, {k: "moa", lab: "Manufacturas agropecuarias", corto: "agropecuarias"},
  {k: "moi", lab: "Manufacturas industriales", corto: "industriales"}, {k: "ce", lab: "Combustibles y energía", corto: "combustibles"}];
const SQ_USO = [{k: "bi", lab: "Bienes intermedios", corto: "intermedios"}, {k: "pa", lab: "Piezas y accesorios", corto: "piezas"}, {k: "bk", lab: "Bienes de capital", corto: "capital"},
  {k: "bc", lab: "Bienes de consumo", corto: "consumo"}, {k: "cl", lab: "Combustibles y lubricantes", corto: "combustibles"}, {k: "va", lab: "Autos de pasajeros", corto: "autos"}];
// precio y consumo de carne, yerba y vino (3 de noviembre de 2026)
// mate y café (29 de diciembre de 2026)
const CY = R.cafe_yerba;
// los países con algún año sin dato en el promedio de la comparación: [["Chile", ["2024"]]]
const cyFaltan = () => T.yerba_paises.map(r => [r.pais, [CY.anio - 2, CY.anio - 1, CY.anio].map(String).filter(a => !String(r.anios).split(", ").includes(a))]).filter(x => x[1].length);
const PCO = R.precio_consumo, PCO_N = {carne: ["de la carne vacuna", "el consumo por habitante"], yerba: ["de la yerba mate", "lo que despachan los molinos"], vino: ["del vino común", "lo que se vende en el país"]};
// precios mayoristas frente a los precios al consumidor y el dólar (3 de noviembre de 2026)
const EMY = R.economia.mayoristas;
// actividad y empleo registrado de cada sector (3 de noviembre de 2026)
const ESE = R.economia.sectores_empleo;
// la canasta de crianza (3 de noviembre de 2026): ECR.edades tiene una entrada por grupo de edad, la de 6 a 12 años es la última
const ECR = R.economia.crianza, ECR6 = ECR.edades.at(-1);
// la producción industrial y minera (3 de noviembre de 2026)
const IND = R.economia.industria;
const conSigno = v => (v > 0 ? "+" : "") + pct(v);
// regiones del índice de precios del INDEC (Cuadro 5 de su metodología de 2019): grupos de ciudades, no provincias. La provincia de Buenos
// Aires está en dos: los 24 partidos, en el Gran Buenos Aires, y el resto, en la Pampeana
const REG_IPC = {"02": ["gba"], "06": ["gba", "pampeana"], "10": ["noroeste"], "14": ["pampeana"], "18": ["noreste"], "22": ["noreste"], "26": ["patagonia"],
  "30": ["pampeana"], "34": ["noreste"], "38": ["noroeste"], "42": ["pampeana"], "46": ["noroeste"], "50": ["cuyo"], "54": ["noreste"], "58": ["patagonia"],
  "62": ["patagonia"], "66": ["noroeste"], "70": ["cuyo"], "74": ["cuyo"], "78": ["patagonia"], "82": ["pampeana"], "86": ["noroeste"], "90": ["noroeste"],
  "94": ["patagonia"]};
// "de" con el nombre de una región: "del Noroeste", "de la Patagonia", "de Cuyo"
const deReg = n => ("de " + REG_ART[n]).replace(/^de el /, "del ");
const REG_ART = {"Gran Buenos Aires": "el Gran Buenos Aires", "Pampeana": "la región Pampeana", "Noreste": "el Noreste", "Noroeste": "el Noroeste", "Cuyo": "Cuyo",
  "Patagonia": "la Patagonia"};
// "del Noreste", "de la Patagonia", "de Cuyo"
const delReg = n => REG_ART[n].startsWith("el ") ? "del " + REG_ART[n].slice(3) : "de " + REG_ART[n];
const inicialMin = t => t.charAt(0).toLowerCase() + t.slice(1);
// como cambioPct, para un sujeto en plural: "subieron 4,0%", "bajaron 1,3%" o "no cambiaron"
const cambioPl = v => Math.round(Math.abs(v) * 10) === 0 ? "no cambiaron" : `${v < 0 ? "bajaron" : "subieron"} ${pct(Math.abs(v))}`;
// Migraciones (etapa 25): el Censo 2022, la serie de los censos, las residencias de la DNM y los argentinos en el exterior (Naciones Unidas)
const MG = R.migraciones, MGC = MG.censo, MGD = MG.dnm, MGO = MG.onu, MGH = MG.historia, MGP = MG.departamentos, MGR = MG.refugio;
// los departamentos más altos: "Comuna 1 (24,6%), Comuna 3 (20,3%) y Comuna 8 (20,2%), las tres de CABA" si son de la misma provincia, y si no,
// "Lago Argentino (Santa Cruz, 56,4%), ..."
const depsTop = top => top.every(d => d[1] === top[0][1])
  ? `${lista(top.map(d => `${d[0]} (${pct(d[2])})`))}, ${top.length === 3 ? "las tres" : "todos"} de ${top[0][1]}`
  : lista(top.map(d => `${d[0]} (${d[1]}, ${pct(d[2])})`));
// Gobierno (etapa 25): las cuentas de la Nación, la recaudación, la deuda, el empleo público y los impuestos de las provincias
// la desocupación de los aglomerados de la EPH (plan de mejora, etapa 4)
const DSO = R.desocupacion, PZA = R.pobreza_aglomerados, INF = R.informalidad, DVC = R.divorcios, VIAL = R.vial, TREN = R.trenes;
const GOB = R.gobierno, GBN = GOB.nacion, GRT = GOB.recaudacion, GBD = GOB.deuda, GBC = GOB.empleo, GBP = GOB.provincial, PRT = GOB.presion, CPA = R.coparticipacion;
// la deuda de cada provincia (plan de mejora, sección 10, 31 de octubre de 2026): en el texto, "2,48 millones de pesos", "780 mil pesos" o
// "392 pesos", y en las barras lo mismo sin "pesos", como el eje
const DPR = R.deuda_provincias;
const milDeuda = v => v >= 1e6 ? `${n2(v / 1e6)} millones` : v >= 1000 ? `${n0(v / 1000)} mil` : n0(v);
// el abandono y la repitencia en la secundaria (plan de mejora, sección 10, 31 de octubre de 2026). ABN.regimen: las jurisdicciones con el
// régimen académico nuevo en el último ciclo (Buenos Aires desde 2024), que no se nombran entre las más bajas
const ABN = R.abandono;
// la telefonía fija del ENACOM (plan de mejora, sección 10, 31 de octubre de 2026)
const TF = R.telefonia, TVP = R.tv_paga;
// la cobertura del suelo de MapBiomas (plan de mejora, sección 10, 31 de octubre de 2026)
const MBS = R.cobertura_suelo;
// las emisiones de gases de efecto invernadero (docs/roadmap/ARGENDATA.md, lista corta 1, 1 de diciembre de 2026): el texto lo lee la lupa
const GEI = R.emisiones;
const GEI_FRASE = {energia: "la energía", agro: "la agricultura y la ganadería", tierra: "el uso de la tierra", procesos: "los procesos industriales", residuos: "los residuos"};
// los médicos por provincia del OFETHuS (plan de mejora, sección 10, 31 de octubre de 2026)
const MDC = R.medicos;
const HSP = R.establecimientos;  // los hospitales públicos por provincia (fase 3 de docs/roadmap/ESTABLECIMIENTOS.md)
const DHO = R.distancia_hospital;  // la distancia de las escuelas rurales al hospital público más cercano (fase 3)
// las escuelas primarias privadas y Aprender por departamento (fase 3, el último cruce, 24 de noviembre de 2026)
const PAP = R.privadas_aprender;
const ESP = R.escuelas_primarias, ESS = R.escuelas_secundarias;  // las escuelas primarias cada 1.000 chicos de 5 a 14 años (fase 3)
// las sociedades nuevas del Registro Nacional de Sociedades (plan de mejora, sección 10, 31 de octubre de 2026)
const SOC = R.sociedades;
const GEM = R.grandes_empresas, LID = R.empresas_lideres;
const pesosDeuda = v => `${milDeuda(v)} pesos`;
// superávit o déficit, en palabras
const sobra = v => v < 0 ? "déficit" : "superávit";
// millones de pesos en billones (un millón de millones)
const billones = millones => `${n1(millones / 1e6)} billones de pesos`;
// el segundo de dos cambios seguidos, sin repetir el verbo si va en la misma dirección que el primero: "subió 1,7% frente al mes anterior y 33,5% en un año"
const yCambio = (a, b) => Math.round(Math.abs(a) * 10) && Math.round(Math.abs(b) * 10) && (a < 0) === (b < 0) ? pct(Math.abs(b)) : cambioPct(b);
// un caso cada cuántos habitantes, redondeado a la centena (la equivalencia que usa usafacts.org: "uno cada 27.600 habitantes")
const unoCada = tasa => n0(Math.round(1e5 / tasa / 100) * 100);
// cuánto cambió un valor, en palabras: "bajó 1,3%", "subió 4,0%" o "no cambió"
const cambioPct = v => Math.round(Math.abs(v) * 10) === 0 ? "no cambió" : `${v < 0 ? "bajó" : "subió"} ${pct(Math.abs(v))}`;
// en cuántas de las 24 jurisdicciones pasó algo: "en 5 de las 24", "en las 24" o "en ninguna"
// millones de pesos en los gráficos, como en el resto del sitio: "4,09 M" en las barras y "2 M" en los ejes
const millonesM = v => n2(v / 1e6) + " M", ejeM = v => v === 0 ? "0" : n1(v / 1e6) + " M";
const deLas24 = n => n === 24 ? "en las 24 jurisdicciones" : n === 0 ? "en ninguna de las 24 jurisdicciones" : `en ${n} de las 24 jurisdicciones`;
// nombres de áreas de concesión: la fuente los escribe en mayúsculas y sin tildes. Desde el 27 de octubre de 2026 (R10 del plan de mejora)
// también se arreglan la provincia pegada con guion bajo ("EL PORTON_MENDOZA"), los números romanos ("Ayala Iii"), las siglas y los códigos
// ("Cnq 7/a", "Ct Neuquen") y las tildes de palabras comunes ("Rio", "Cajon"). Los nombres propios que no están en la lista quedan como vienen
const TILDE_AREA = {rio: "río", leon: "león", maria: "maría", cajon: "cajón", porton: "portón", cañadon: "cañadón", fortin: "fortín",
  estacion: "estación", explotacion: "explotación", fraccion: "fracción", cordon: "cordón", volcan: "volcán", oceano: "océano",
  octogono: "octógono", guardian: "guardián", hernandez: "hernández", fernandez: "fernández", coiron: "coirón", payun: "payún",
  trebol: "trébol", ines: "inés", aguila: "águila", tunuyan: "tunuyán", neuquen: "neuquén", ceron: "cerón", zuñiga: "zúñiga",
  martin: "martín", angela: "ángela", saenz: "sáenz", eolico: "eólico", ampliacion: "ampliación", biogas: "biogás"};
const SIGLA_AREA = new Set(["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "cnq", "cn", "cgsj", "ca", "lp", "rn", "ni", "ct", "ctbg",
  "ctbrs", "pe", "pah", "mater"]);
const tituloArea = s => String(s || "").trim().toLowerCase()
  .replace(/_(\p{L}+)$/u, (m, p) => ` (${(TILDE_AREA[p] || p).replace(/^./, c => c.toUpperCase())})`)
  .replace(/[\p{L}\d/.]+/gu, w => SIGLA_AREA.has(w) || /\d/.test(w) && w.length < 6 ? w.toUpperCase() : TILDE_AREA[w] || w)
  .replace(/(^|[\s\-(.])([a-záéíóúñü])/g, (m, a, b) => a + b.toUpperCase())
  .replace(/ (De|Del|Y)(?= )/g, (m, w) => " " + w.toLowerCase()).replace(/ de (La|Las|Los) /g, (m, w) => ` de ${w.toLowerCase()} `).replace(/ Sa$/, " SA");
// mapa de pozos no convencionales: un tono por grupo de años de inicio, del más viejo (claro) al más nuevo (oscuro)
const COL_POZOS = ["#B9D3EC", "#7FB0DD", "#3F86C6", "#1F5E97", "#0B2F52"].map(c => tono(c));
const masPct = v => (v > 0 ? "+" : "") + pct(v);
const creceCae = (v, sube = "creció", baja = "cayó") => `${v < 0 ? baja : sube} ${pct(Math.abs(v))}`;
const TRIM_N = ["primer", "segundo", "tercer", "cuarto"];
const NOMBRE_INS = n => n.startsWith("Resto") ? "el grupo de grifería, tubos de acero sin costura y vidrio plano" : n.charAt(0).toLowerCase() + n.slice(1);
const CUENCA_N = {neuquina: "la Neuquina", gsj: "la del Golfo San Jorge", austral: "la Austral", noroeste: "la del Noroeste", cuyana: "la Cuyana"};
const cuencasTxt = c => lista(Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${CUENCA_N[k]} (${pct(v)})`));
const topViv = k => [...T.vivienda_provincias].sort((a, b) => b[k] - a[k]);
const VIV_IND = {
  pct_alquila: {nombre: "Hogares que alquilan", f: pct,
    // la cifra destacada de la ficha ya dice la parte que alquila: el texto empieza por los propietarios
    t: () => `En el Censo 2022, el ${pct(VV.pct_propia)} de los hogares era propietario de su vivienda. ` +
      `El alquiler era más común en ${CN.viv_top.pct_alquila[0]} (${pct(CN.viv_top.pct_alquila[1])}) y menos en ${CN.viv_low.pct_alquila[0]} (${pct(CN.viv_low.pct_alquila[1])}).`},
  pct_hacinamiento: {nombre: "Hogares con hacinamiento crítico", f: pct,
    t: () => `En el Censo 2022, el ${pct(VV.pct_hacinamiento)} de los hogares vivía con más de tres personas por cuarto, lo que el INDEC llama hacinamiento crítico. ` +
      `Iba del ${pct(CN.viv_top.pct_hacinamiento[1])} en ${CN.viv_top.pct_hacinamiento[0]} al ${pct(CN.viv_low.pct_hacinamiento[1])} en ${CN.viv_low.pct_hacinamiento[0]}.`},
  pct_materiales_4: {nombre: "Hogares en viviendas de calidad IV", f: pct,
    t: () => `En el Censo 2022, el ${pct(VV.pct_materiales_4)} de los hogares vivía en una vivienda con pisos y techos de la calidad más baja de las cuatro que distingue el INDEC. ` +
      `Iba del ${pct(CN.viv_top.pct_materiales_4[1])} en ${CN.viv_top.pct_materiales_4[0]} al ${pct(CN.viv_low.pct_materiales_4[1])} en ${CN.viv_low.pct_materiales_4[0]}.`},
  construccion_cada_1000: {nombre: "Viviendas en construcción cada 1.000", f: n1,
    t: () => `El día del Censo 2022 había ${n0(CN.viv_abs.en_construccion)} viviendas en construcción, ${n1(VV.construccion_cada_1000)} cada 1.000 viviendas particulares. ` +
      `La proporción más alta era la de ${CN.viv_top.construccion_cada_1000[0]} (${n1(CN.viv_top.construccion_cada_1000[1])}) y la más baja, la de ${CN.viv_low.construccion_cada_1000[0]} (${n1(CN.viv_low.construccion_cada_1000[1])}).`},
  pct_alquiler_venta: {nombre: "Viviendas en alquiler o venta, sin habitar", f: pct,
    t: () => `El día del Censo 2022, el ${pct(VV.pct_alquiler_venta)} de las viviendas particulares no tenía residentes porque se ofrecía en alquiler o en venta. ` +
      `La proporción más alta era la de ${CN.viv_top.pct_alquiler_venta[0]} (${pct(CN.viv_top.pct_alquiler_venta[1])}) y la más baja, la de ${CN.viv_low.pct_alquiler_venta[0]} (${pct(CN.viv_low.pct_alquiler_venta[1])}).`},
  pct_uso_temporal: {nombre: "Viviendas de uso temporal", f: pct,
    t: () => `El día del Censo 2022, el ${pct(VV.pct_uso_temporal)} de las viviendas particulares se usaba para vacaciones, fines de semana o como segunda residencia, sin residentes habituales. ` +
      `La proporción más alta era la de ${CN.viv_top.pct_uso_temporal[0]} (${pct(CN.viv_top.pct_uso_temporal[1])}) y la más baja, la de ${CN.viv_low.pct_uso_temporal[0]} (${pct(CN.viv_low.pct_uso_temporal[1])}).`},
};
// las medidas del bloque de relieve de f-cumbres (el dibujo está con los demás, en DIB.cumbres): van acá porque la nota las usa
const CU = {PASO: 100, INDICE: 500, BASE: 3000, R_MAX: 4000, EXAG: 1.5, FI: 36 * Math.PI / 180, GIRO: -0.45, PIE: 250};

const LEAD = {
  petroleo: v => v === "cuenca"
    ? `En ${PG.mes}, el petróleo salió de cinco cuencas: ${cuencasTxt(PG.cuencas_pet)}. La Neuquina abarca Neuquén y partes de Mendoza, Río Negro y La Pampa.`
    // la cifra destacada ya dice la producción del último mes: el texto empieza por lo que va del año
    : `Entre enero y ${MESES[PG.ytd.pet.mes - 1]} de ${PG.ytd.pet.anio}, la producción de petróleo ${creceCae(PG.ytd.pet.var)} frente a los mismos meses de ${PG.ytd.pet.anio - 1}. ` +
      `En ${PG.mes}, el ${pct(PG.pct_nc)} salió de pozos no convencionales: el ${pct(PG.pct_shale)} de shale y el resto de tight. ` +
      `El promedio anual más bajo de la serie, que empieza en ${PG.anio_ini}, fue el de ${PG.anio_min}, con ${n0(PG.kbd_min)} mil barriles por día.`,
  gas: v => v === "cuenca"
    ? `En ${PG.mes}, el gas salió de estas cuencas: ${cuencasTxt(PG.cuencas_gas)}. La Austral incluye los yacimientos del mar frente a Tierra del Fuego.`
    // la cifra destacada ya dice la producción del último mes: el texto empieza por lo que va del año
    : `Entre enero y ${MESES[PG.ytd.gas.mes - 1]} de ${PG.ytd.gas.anio}, la producción de gas natural ${creceCae(PG.ytd.gas.var)} frente a los mismos meses de ${PG.ytd.gas.anio - 1}. ` +
      `En ${PG.mes}, el ${pct(PG.pct_gas_nc)} salió de pozos no convencionales. ` +
      `El promedio de ${PG.anio_ult} fue de ${n1(PG.gas_ult)} millones de metros cúbicos por día, y el promedio anual más bajo de la serie, el de ${PG.anio_min_gas}, con ${n1(PG.gas_min)}.`,
  "gas-hogares": () => {
    const alto = topViv("pct_gas_red").slice(0, 3);
    // la cifra destacada ya dice la parte que cocina con gas de red: el texto empieza por la garrafa
    return `En el Censo 2022, el ${pct(VV.pct_garrafa)} de los hogares cocinaba con gas en garrafa. ` +
      (CN.gas_nea.length ? `En ${lista(CN.gas_nea)}, menos de ${Math.ceil(CN.gas_nea_max)} de cada 100 hogares cocinaban con gas de red. ` : "") +
      `Los porcentajes más altos eran los de ${lista(alto.map(r => `${r.territorio} (${pct(r.pct_gas_red)})`))}.`;
  },
  "hidro-provincias": v => {
    const fila = c => T.hidrocarburos_provincias.find(r => r.territorio === c) || {};
    if (v === "gas_mmm3d") {
      const t = fila(PG.top_gas);
      return `Entre ${PG.v_desde} y ${PG.v_hasta}, ${PG.top_gas} produjo el ${pct(PG.top_gas_pct)} del gas del país: ${n1(t.gas_mmm3d)} millones de metros cúbicos por día, contra ${n1(t.gas_mmm3d_antes)} en los mismos meses de diez años antes. ` +
        `Los yacimientos del mar argentino aportaron el ${pct(PG.mar_gas_pct)}.`;
    }
    // la cifra destacada ya dice la parte de la primera provincia: el texto empieza por lo que produjo y diez años antes
    return `Entre ${PG.v_desde} y ${PG.v_hasta}, ${PG.top} produjo ${n0(PG.top_kbd)} mil barriles de petróleo por día, contra ${n0(PG.top_antes)} mil en los mismos meses de diez años antes. ` +
      `${PG.segundo}, la segunda, produjo ${n0(PG.segundo_kbd)} mil, contra ${n0(PG.segundo_antes)} mil. En total, ${PG.n_prov} provincias producen petróleo o gas, además de los yacimientos del mar de jurisdicción nacional. La formación Vaca Muerta dio el ${pct(PG.vm_pct)} del petróleo del país.`;
  },
  // áreas de concesión (etapa 21): el último año completo. El texto de un área elegida lo arma textoArea()
  "areas-hidro": v => {
    const gas = v === "gas", t = gas ? PG.areas_gas_top : PG.areas_pet_top;
    const cant = x => gas ? `${n1(x)} millones de metros cúbicos de gas por día` : `${kbdF(x)} mil barriles de petróleo por día`;
    return `En ${PG.areas_anio}, ${PG.areas_n} áreas de concesión produjeron petróleo o gas. La mitad del ${gas ? "gas" : "petróleo"} del país salió de ${gas ? PG.areas_n50_gas : PG.areas_n50_pet} de ellas` +
      `${gas ? `, y las diez que más produjeron sumaron el ${pct(PG.areas_top10_gas)}` : ""}. ` +
      `La primera fue ${tituloArea(t.nombre)}, ${t.territorio === "Mar argentino" ? "en el mar argentino" : "en " + t.territorio}, con ${cant(t.v)}, el ${pct(t.pct)} del país` +
      (t.nc >= 99.95 ? ", todo de formaciones no convencionales" : t.nc >= 95 ? ", casi todo de formaciones no convencionales" : t.nc > 0 ? `, el ${pct(t.nc)} de formaciones no convencionales` : ", todo de formaciones convencionales") +
      `. ${t.antes > 0 ? `En ${PG.areas_anio - 10} producía ${cant(t.antes)}.` : `En ${PG.areas_anio - 10} no producía.`}`;
  },
  "empresas-hidro": v => {
    const e = [...T.hidrocarburos_empresas].filter(r => r.nombre !== "Otras empresas").sort((a, b) => b.pct_gas - a.pct_gas);
    return v === "pct_gas"
      ? `Entre ${PG.v_desde} y ${PG.v_hasta}, la empresa que más gas produjo fue ${e[0].nombre}, con el ${pct(e[0].pct_gas)} del país, seguida por ${e[1].nombre} (${pct(e[1].pct_gas)}) y ${e[2].nombre} (${pct(e[2].pct_gas)}). Un mismo grupo empresario puede aparecer en más de una barra, porque puede declarar con más de una razón social.`
      // la cifra destacada ya dice la parte de la primera empresa: el texto empieza por cuántas declararon producción
      : `Entre ${PG.v_desde} y ${PG.v_hasta}, ${PG.n_empresas} empresas declararon producción de petróleo. Las ${PG.emp_n} del gráfico sumaron el ${pct(100 - PG.emp_resto_pct)}. ` +
        `Un mismo grupo empresario puede aparecer en más de una barra, porque puede declarar con más de una razón social.`;
  },
  // la cifra destacada ya dice los puestos del trimestre: el texto empieza por cómo cambiaron en un año
  "empleo-hidro": () => `En el ${CN.emp_trim}, los puestos asalariados registrados del sector privado en la extracción de petróleo y gas y sus servicios ` +
    `${creceCae(CN.pet_emp_var, "crecieron", "cayeron")} frente al ${CN.emp_trim_ant}, en las provincias con dato en los dos trimestres. ${CN.pet_emp_top} es la provincia con más puestos: ${n0(CN.pet_emp_top_v)}. ` +
    `CABA aparece en el gráfico porque el registro cuenta cada puesto en la provincia donde la empresa declara a sus trabajadores, que puede no ser la del yacimiento.`,
  regalias: v => v === "usd_crudo_hab"
    ? `En ${PG.reg_usd_anio}, las regalías de petróleo crudo sumaron ${n0(PG.reg_usd_total)} millones de dólares. En ${PG.reg_usd_top} equivalieron a ${n0(PG.reg_usd_top_hab)} dólares por habitante. ` +
      `El año más alto de la serie, que empieza en ${PG.reg_usd_ini}, fue ${PG.reg_usd_max_anio}, con ${n0(PG.reg_usd_max)} millones.`
    // la cifra destacada ya dice la provincia donde más pesan: el texto empieza por cuántas superan cada umbral
    : `En ${PG.reg_anio}, las regalías fueron el 10% o más de los ingresos totales en ${PG.reg_n_10} provincias y quedaron entre el 1% y el 10% en otras ${PG.reg_n_1 - PG.reg_n_10}. ` +
      `En las ${24 - PG.reg_n_1} jurisdicciones restantes fueron menos del 1%. El porcentaje suma todas las regalías: las de petróleo y gas, y también las mineras y las hidroeléctricas.` +
      (Object.keys(PG.reg_atrasadas).length ? ` ${lista(Object.entries(PG.reg_atrasadas).map(([p, a]) => `${p} va con ${a}`))}, su último año publicado.` : ""),
  reservas: v => v === "horizonte"
    // la cifra destacada ya dice los años de petróleo: la vista empieza por los de gas
    ? `Al ritmo de producción de ${PG.res_anio}, las reservas comprobadas de gas alcanzaban para ${n1(PG.res_hor_gas)} años. ` +
      `En ${PG.res_ini}, las de petróleo alcanzaban para ${n1(PG.res_hor_pet_ini)} años y las de gas, para ${n1(PG.res_hor_gas_ini)}.`
    : v === "gas"
    ? `Al 31 de diciembre de ${PG.res_anio}, las reservas comprobadas de gas eran de ${n0(PG.res_gas)} mil millones de metros cúbicos, ${n1(PG.res_hor_gas)} años de producción al ritmo de ese año. ` +
      `El ${pct(PG.res_nc_gas)} era no convencional y el ${pct(PG.res_nq_gas)} estaba en Neuquén. En ${PG.res_ini} eran ${n0(PG.res_gas_ini)} mil millones.`
    // la cifra destacada ya dice los años de producción: el texto empieza por el volumen
    : `Al 31 de diciembre de ${PG.res_anio}, las reservas comprobadas de petróleo eran de ${n0(PG.res_pet)} millones de metros cúbicos, unos ${n0(PG.res_bbl * 1000)} millones de barriles. ` +
      `${PG.res_var_pet >= 0 ? "Crecieron" : "Cayeron"} ${pct(Math.abs(PG.res_var_pet))} frente a ${PG.res_anio_ant}. El ${pct(PG.res_nc_pet)} era no convencional y el ${pct(PG.res_nq_pet)} estaba en Neuquén. Las de gas alcanzaban para ${n1(PG.res_hor_gas)} años de producción.`,
  // la cifra destacada ya dice el saldo: el texto empieza por las exportaciones y las importaciones
  "balanza-energetica": () => `En ${PG.bal_anio}, la Argentina exportó ${n0(PG.bal_expo)} millones de dólares en combustibles y energía. Importó ${n0(PG.bal_impo)} millones en combustibles y lubricantes. ` +
    (PG.bal_def_n ? `Entre ${PG.bal_def_desde} y ${PG.bal_def_hasta}, el saldo fue negativo en ${PG.bal_def_n} de ${PG.bal_def_hasta - PG.bal_def_desde + 1} años. El déficit más grande fue el de ${PG.bal_def_max_anio}: ${n0(PG.bal_def_max)} millones. ` : "") +
    `Entre enero y ${MESES[PG.bal_ytd.mes - 1]} de ${PG.bal_ytd.anio}, el saldo fue de ${saldoTx(PG.bal_ytd.saldo)} y las exportaciones ${creceCae(PG.bal_ytd_expo.var, "crecieron", "cayeron")} frente a los mismos meses de ${PG.bal_ytd.anio - 1}.`,
  "mundo-petroleo": v => {
    const m = PG.mundo, q = m.neuquen;
    return v === "gas_bcm"
      ? `Según la estimación de la Administración de Información Energética de los Estados Unidos (EIA), en gas natural la Argentina fue el productor número ${m.gas_bcm.puesto} del mundo en ${m.gas_bcm.anio}, con ${n1(m.gas_bcm.arg)} mil millones de metros cúbicos, el ${pct(m.gas_bcm.pct)} del total mundial.`
      // la cifra destacada ya dice el puesto: el texto empieza por cuánto produce y qué parte del mundo es
      : `Según la estimación de la Administración de Información Energética de los Estados Unidos (EIA), en ${m.crudo_kbd.anio} la Argentina produjo ${n0(m.crudo_kbd.arg)} mil barriles de petróleo por día, el ${pct(m.crudo_kbd.pct)} del total mundial.` +
        (m.crudo_kbd.anio === PG.anio_ult ? ` La Secretaría de Energía, que usa el resto de la página, registra ${n0(PG.kbd_ult)} mil: la EIA estima a todos los países con un mismo criterio.` : "") +
        (q ? ` Si Neuquén fuera un país, con ${n0(q.kbd)} mil barriles por día estaría en el puesto ${q.puesto}, entre ${q.arriba} y ${q.abajo}.` : "");
  },
  // productividad de los pozos de Vaca Muerta por año de inicio (etapa 19): años completos
  productividad: v => v === "metro"
    ? `Por cada 1.000 metros de rama horizontal, los pozos que empezaron a producir en ${PG.cos_ult} sacaron en su primer año ${n0(PG.bpm_ult)} barriles de petróleo. ` +
      (PG.bpm_ult < PG.bpm_max ? `El máximo fue el de los pozos de ${PG.bpm_max_anio}, con ${n0(PG.bpm_max)}. Los pozos de ${PG.cos_ult} son más largos (${n0(PG.rama_m_ult)} metros de rama en promedio, ` +
        `contra ${n0(PG.rama_m_bpm_max)}), pero cada metro rindió ${pct(-PG.bpm_var)} menos.` : `Es el máximo desde ${PG.rama_desde}.`)
    : v === "curvas"
    ? `Cada línea suma, mes a mes, el petróleo que sacó en promedio un pozo desde que empezó a producir, según su año de inicio. A los doce meses, un pozo de ${PG.cos_ult} ` +
      `había sacado ${n0(PG.curva12_ult)} mil barriles de petróleo y uno de ${PG.curvas[0]}, ${n0(PG.curva12_ini)} mil.`
    // la cifra destacada ya dice lo que sacó un pozo del último año: el texto empieza por cuántos pozos empezaron ese año y por el máximo
    : `En ${PG.cos_ult} empezaron a producir ${n0(PG.cos_pozos_ult)} pozos petroleros de shale en Vaca Muerta.` +
      (PG.cos_max !== PG.cos_ult ? ` Los que más petróleo sacaron en sus primeros doce meses fueron los de ${PG.cos_max}, con ${n0(PG.cos_kbbl_max)} mil barriles en promedio cada uno.`
        : ` Son los que más petróleo sacaron en sus primeros doce meses desde ${PG.cos_ini}.`) +
      ` La serie llega hasta ${PG.cos_ult} porque no todos los pozos que empezaron después cumplieron todavía doce meses de producción.`,
  // consumo eléctrico de los hogares por provincia (etapa 21, CAMMESA): la Ciudad y la provincia de Buenos Aires van juntas
  "electricidad-provincias": v => {
    if (v === "mes") return `En promedio entre ${e.el_est_desde} y ${e.el_ult}, el mes en que más electricidad consumieron los hogares del país fue ${e.el_mes_max}, con ${n0(e.el_mes_max_kwh)} kWh por habitante, ` +
      `y el de menor consumo, ${e.el_mes_min}, con ${n0(e.el_mes_min_kwh)}.`;
    // la cifra destacada ya dice el consumo del último año: la serie empieza por cuánto cambió
    if (v === "serie") return `Entre ${e.el_ini} y ${e.el_ult}, el consumo de electricidad de los hogares por habitante ${cambioPct((e.el_pais / e.el_pais_ini - 1) * 100)}. ` +
      `En ${e.el_ini} era de ${n0(e.el_pais_ini)} kWh por año` +
      (e.el_max_anio === e.el_ult ? `, y el de ${e.el_ult} es el valor más alto de la serie.` : `. El año de mayor consumo fue ${e.el_max_anio}, con ${n0(e.el_max)}.`) +
      (e.el_min_anio !== e.el_ini ? ` El de menor consumo fue ${e.el_min_anio}, con ${n0(e.el_min)}.` : "");
    const t = e.el_top, b = e.el_bajo;
    // la cifra destacada ya dice el consumo del país: el texto empieza por las provincias de los extremos
    return `En ${e.el_ult}, los hogares de ${t[0]} consumieron ${n0(t[1])} kilovatios hora (kWh) por habitante${conVeces(t[1], e.el_pais)}, el valor más alto. ` +
      `Los de ${b[0]} consumieron ${n0(b[1])}${conVeces(b[1], e.el_pais)}, el más bajo. En ${e.el_res_top[0]}, los hogares fueron el ${pct(e.el_res_top[1])} de la demanda de electricidad, y en ${e.el_res_bajo[0]}, el ${pct(e.el_res_bajo[1])}. ` +
      `Los datos son de CAMMESA, la empresa que administra el mercado eléctrico mayorista, que informa juntas CABA y la provincia de Buenos Aires y no incluye Tierra del Fuego.`;
  },
  // demanda eléctrica de comercios e industrias por provincia (etapa 23, CAMMESA): por habitante en cada categoría de tarifa y las partes de
  // la demanda de cada provincia. La Ciudad y la provincia de Buenos Aires van juntas, como en los hogares
  "electricidad-sectores": v => {
    const P = e.els_pct, g0 = e.els_gwh_ini, g1 = e.els_gwh_ult;
    // cuánto cambió la demanda de cada categoría en el país desde el primer año
    const cambio = k => { const v = (g1[k] / g0[k] - 1) * 100; return `${v < 0 ? "bajó" : "creció"} ${pct(Math.abs(v))}`; };
    // la cifra destacada ya dice la parte de las industrias y los grandes comercios: la vista empieza por los hogares y los comercios
    if (v === "partes") return `En ${e.el_ult}, los hogares usaron el ${pct(P.res)} de la electricidad que registra CAMMESA y los comercios y servicios, el ${pct(P.com)}. ` +
      `La parte de las industrias y los grandes comercios va del ${pct(e.els_pct_ind_top[1])} ` +
      `de la demanda en ${e.els_pct_ind_top[0]} al ${pct(e.els_pct_ind_bajo[1])} en ${e.els_pct_ind_bajo[0]}. Entre ${e.el_ini} y ${e.el_ult}, la demanda de los hogares ` +
      `${cambio("res")}, la de los comercios y servicios ${cambio("com")} y la de las industrias y los grandes comercios ${cambio("ind")}.`;
    if (v === "com") {
      const t = e.els_com_top, b = e.els_com_bajo;
      return `En ${e.el_ult}, los comercios, los servicios y el alumbrado público (los usuarios que no son hogares y demandan una potencia de menos de 300 kilovatios) usaron ${n0(e.els_com)} kWh ` +
        `de electricidad por habitante en el país, el ${pct(P.com)} de la demanda. El valor más alto fue el de ${t[0]}, con ${n0(t[1])}${conVeces(t[1], e.els_com)}, ` +
        `y el más bajo, el de ${b[0]}, con ${n0(b[1])}${conVeces(b[1], e.els_com)}.`;
    }
    const t = e.els_ind_top, b = e.els_ind_bajo;
    // la cifra destacada ya dice la parte de la demanda: el texto empieza por lo que usaron por habitante
    return `En ${e.el_ult}, las industrias y los grandes comercios (los que demandan una potencia de 300 kilovatios o más) usaron ${n0(e.els_ind)} kWh de electricidad por habitante en el país. ` +
      `El valor más alto fue el de ${t[0]}, con ${n0(t[1])}${conVeces(t[1], e.els_ind)}, y el más bajo, el de ${b[0]}, ` +
      `con ${n0(b[1])}${conVeces(b[1], e.els_ind)}. Donde hay una gran planta industrial o minera, una sola empresa puede concentrar buena parte de la demanda de la provincia.`;
  },
  // salarios de los asalariados registrados privados por provincia (etapa 23, OEDE): el último mes sin aguinaldo o la serie en pesos de igual valor
  salarios: v => {
    if (v === "mes") {
      const max = SA.real_max_mes === SA.real_desde ? `el de su primer mes, ${SA.real_max_mes}` : `el de ${SA.real_max_mes}`;
      return `Descontada la inflación con el índice de precios al consumidor del INDEC, el salario promedio del país de ${SA.mes} fue ` +
        `${pct(Math.abs(SA.real_vs_ini))} ${SA.real_vs_ini < 0 ? "más bajo" : "más alto"} que el de ${SA.real_ini_mes}. El más alto de la serie fue ${max}, ` +
        `con ${n0(SA.real_max)} pesos de ${SA.mes}, y el más bajo, el de ${SA.real_min_mes}, con ${n0(SA.real_min)}. El gráfico no muestra junio ni diciembre, que incluyen el aguinaldo.`;
    }
    // la cifra destacada y la descripción ya dicen el salario del país y su mes: el texto empieza por lo que el gráfico no muestra
    return `Descontada la inflación, el salario promedio del país ${cambioPct(SA.var_real_12m)} frente a ${SA.ant} y subió ${deLas24(SA.n_suben)}. ` +
      `El más alto fue el de ${SA.top[0]}, con ${n0(SA.top[1])} pesos${conVeces(SA.top[1], SA.pais)}, y el más bajo, el de ${SA.bajo[0]}, con ${n0(SA.bajo[1])}${conVeces(SA.bajo[1], SA.pais)}.`;
  },
  // salario de un maestro de grado con 10 años de antigüedad (etapa 23, Coordinación General de Estudio de Costos del Sistema Educativo (CGECSE))
  "salario-docente": v => {
    if (v === "serie") return `Descontada la inflación con el índice de precios al consumidor del INDEC, el salario promedio de un maestro de grado del país en ${DC.trim} fue ` +
      `${pct(Math.abs(DC.real_vs_ini))} ${DC.real_vs_ini < 0 ? "más bajo" : "más alto"} que en ${DC.real_ini}` +
      (DC.real_max_trim === DC.real_desde ? `. El trimestre más alto de la serie fue el primero, ${DC.real_desde}, y el más bajo, el de ${DC.real_min_trim}.`
        : `. Desde ${DC.real_desde}, el trimestre más alto fue el de ${DC.real_max_trim} y el más bajo, el de ${DC.real_min_trim}.`) + ` Hasta ${DC.fonid_fin} el salario incluía el Fondo Nacional de Incentivo Docente y la conectividad que pagaba la Nación, y desde ${DC.fonid_ini} ` +
      `no los incluye. Entre esos dos trimestres, el promedio del país ${cambioPct(DC.fonid_var)}, descontada la inflación.`;
    const ex = DC.extra.length === 1 ? ` En ${DC.extra[0][0]}, ese salario incluye una suma extraordinaria de ${n0(DC.extra[0][1])} pesos, que el gráfico suma a su barra.`
      : DC.extra.length ? ` En ${lista(DC.extra.map(x => x[0]))}, ese salario incluye sumas extraordinarias, que el gráfico suma a sus barras.` : "";
    // la cifra destacada ya dice el salario promedio del país: el texto empieza por cómo cambió descontada la inflación
    return `Descontada la inflación, el salario promedio de un maestro de grado del país ${cambioPct(DC.var_real_12m)} frente a ${DC.ant}. ` +
      `Con 10 años de antigüedad y jornada simple, el más alto fue el de ${DC.top[0]}, con ${n0(DC.top[1])} pesos brutos por mes${conVeces(DC.top[1], DC.pais)}, ` +
      `y el más bajo, el de ${DC.bajo[0]}, con ${n0(DC.bajo[1])}${conVeces(DC.bajo[1], DC.pais)}.` + ex;
  },
  // inversión en educación por alumno de gestión estatal (etapa 23, Coordinación General de Estudio de Costos del Sistema Educativo (CGECSE))
  "inversion-educativa": v => {
    if (v === "pct") return `En ${IE.anio}, la educación fue el ${pct(IE.pct_pais)} del gasto público de las provincias en el total del país. La parte más alta fue la de ` +
      `${IE.pct_top[0]}, con el ${pct(IE.pct_top[1])}, y la más baja, la de ${IE.pct_bajo[0]}, con el ${pct(IE.pct_bajo[1])}.`;
    if (v === "serie") return `Descontada la inflación con el deflactor del PBI, en pesos de ${IE.anio}, la inversión por alumno de gestión estatal del país pasó de ${n0(IE.real_ini)} en ${IE.ini} a ` +
      `${n0(IE.pais)} en ${IE.anio}. El año más alto fue ${IE.real_max_anio}, con ${n0(IE.real_max)}, y el más bajo, ${IE.real_min_anio}, con ${n0(IE.real_min)}.`;
    // la cifra destacada ya dice la inversión por alumno del país: el texto empieza por los extremos
    return `En ${IE.anio}, la inversión por alumno de las escuelas de gestión estatal fue más alta en ${IE.top[0]}, con ${n0(IE.top[1])} pesos${conVeces(IE.top[1], IE.pais)}, ` +
      `y más baja en ${IE.bajo[0]}, con ${n0(IE.bajo[1])}${conVeces(IE.bajo[1], IE.pais)}. La cifra suma lo que gasta cada provincia en educación y lo que le transfiere la Nación.`;
  },
  // seguridad (etapa 23, SNIC y SNEEP): delitos por tipo, robos y hurtos, homicidios dolosos y personas privadas de libertad
  delitos: v => {
    const t = SG.total_tasa / SG.total_tasa_ant * 100 - 100;
    if (v === "serie") return `Desde ${SG.anio_ini}, la tasa de robos del país fue la más alta en ${SG.robos_max_anio}, con ${n0(SG.robos_max)} cada 100.000 habitantes, y en ${SG.anio} ` +
      `fue de ${n0(SG.robos)}. Los hurtos pasaron de ${n0(SG.hurtos_ini)} en ${SG.anio_ini} a ${n0(SG.hurtos)} en ${SG.anio}. Las estafas y defraudaciones por medios virtuales, ` +
      `que el SNIC cuenta aparte desde ${SG.estafas_ini}, pasaron de ${n0(SG.estafas_tasa_ini)} a ${n0(SG.estafas_tasa)} cada 100.000 habitantes.`;
    // la cifra destacada ya dice la tasa del país: el texto empieza por el total de delitos y cómo cambió la tasa
    return `En ${SG.anio}, las fuerzas policiales y de seguridad registraron ${n0(SG.total)} delitos en el país. La tasa cada 100.000 habitantes ` +
      `fue un ${pct(Math.abs(t))} ${t < 0 ? "menor" : "mayor"} que en ${SG.anio - 1}. Los más frecuentes, como parte del total, fueron ${lista(SG.tipos.map(([d, , p]) => `${d.toLowerCase()} (${pct(p)})`))}.`;
  },
  robos: v => {
    const r = SG.robos / SG.robos_ant * 100 - 100, h = SG.hurtos / SG.hurtos_ant * 100 - 100;
    // la Ciudad recibe cada día a muchas personas que viven en otras jurisdicciones: se dice en la misma oración que la nombra
    const deDia = t => t === "CABA" ? " CABA recibe cada día a muchas personas que viven en otras jurisdicciones, pero la tasa se calcula solo con quienes viven en ella." : "";
    if (v === "serie") return `Desde ${SG.anio_ini}, la tasa de robos del país fue la más alta en ${SG.robos_max_anio}, con ${n0(SG.robos_max)} cada 100.000 habitantes. ` +
      `En ${SG.anio} fue de ${n0(SG.robos)}, y la de hurtos, de ${n0(SG.hurtos)} (en ${SG.anio_ini}, ${n0(SG.robos_ini)} y ${n0(SG.hurtos_ini)}).`;
    if (v === "hurtos") return `En ${SG.anio} se registraron ${n0(SG.hurtos)} hurtos cada 100.000 habitantes en el país, un ${pct(Math.abs(h))} ${h < 0 ? "menos" : "más"} que en ${SG.anio - 1}. ` +
      `La tasa más alta fue la de ${SG.hurtos_top[0]}, con ${n0(SG.hurtos_top[1])}${conVeces(SG.hurtos_top[1], SG.hurtos)}, y la más baja, la de ` +
      `${SG.hurtos_bajo[0]}, con ${n0(SG.hurtos_bajo[1])}${conVeces(SG.hurtos_bajo[1], SG.hurtos)}.${deDia(SG.hurtos_top[0])}`;
    // la cifra destacada ya dice la tasa de robos del país: el texto empieza por cómo cambió frente al año anterior
    return `En ${SG.anio}, la tasa de robos del país ${r < 0 ? "bajó" : "subió"} un ${pct(Math.abs(r))} frente a ${SG.anio - 1}. ` +
      `Bajó ${deLas24(SG.n_robos_bajan)}. La tasa más alta fue la de ${SG.robos_top[0]}, con ${n0(SG.robos_top[1])}${conVeces(SG.robos_top[1], SG.robos)}, ` +
      `y la más baja, la de ${SG.robos_bajo[0]}, con ${n0(SG.robos_bajo[1])}${conVeces(SG.robos_bajo[1], SG.robos)}.${deDia(SG.robos_top[0])}`;
  },
  homicidios: v => {
    // la cifra destacada ya dice la tasa del último año: la serie empieza por el año más alto y la vista por provincia, por el total de víctimas
    if (v === "serie") return `Desde ${SG.anio_ini}, la tasa de víctimas de homicidios dolosos del país fue la más alta en ${SG.hom_max_anio}, con ${n1(SG.hom_max)} ` +
      `cada 100.000 habitantes. En ${SG.anio_ini} fue de ${n1(SG.hom_ini)}` +
      (SG.hom_min_anio === SG.anio ? `, y la de ${SG.anio} es la más baja de la serie.` : `, y en ${SG.anio}, de ${n1(SG.hom_tasa)}.`);
    return `En ${SG.anio}, ${n0(SG.hom_victimas)} personas fueron víctimas de homicidios dolosos en el país` +
      (SG.hom_min_anio === SG.anio ? `, y la tasa fue la más baja desde ${SG.anio_ini}` : "") + `. El ${pct(SG.hom_varones)} de las víctimas eran varones. ` +
      `Entre ${SG.hom3_desde} y ${SG.anio}, el país tuvo en promedio ${n1(SG.hom3_pais)} víctimas cada 100.000 habitantes por año. La tasa más alta fue la de ${SG.hom3_top[0]}, con ${n1(SG.hom3_top[1])}${conVeces(SG.hom3_top[1], SG.hom3_pais)}, ` +
      `y la más baja, la de ${SG.hom3_bajo[0]}, con ${n1(SG.hom3_bajo[1])}${conVeces(SG.hom3_bajo[1], SG.hom3_pais)}.`;
  },
  carceles: v => {
    if (v === "prov") return `Al 31 de diciembre de ${SG.sn_anio}, la tasa más alta de los servicios penitenciarios provinciales fue la de ${SG.sn_top[0]}, con ${n0(SG.sn_top[1])} ` +
      `personas privadas de libertad cada 100.000 habitantes de la provincia, y la más baja, la de ${SG.sn_bajo[0]}, con ${n0(SG.sn_bajo[1])}. Las cárceles del Servicio ` +
      `Penitenciario Federal, que van aparte, alojaban a ${n0(SG.sn_spf)} personas. CABA no tiene un servicio penitenciario propio. No se cuentan las personas detenidas en comisarías ni las que tienen prisión domiciliaria.`;
    // la cifra destacada ya dice la tasa del país: el texto empieza por el total de personas
    return `Al 31 de diciembre de ${SG.sn_anio} había ${n0(SG.sn_personas)} personas privadas de libertad en las cárceles del país. ` +
      `En ${SG.sn_ini} eran ${n0(SG.sn_personas_ini)}, ${n0(SG.sn_tasa_ini)} cada 100.000 habitantes. El ${pct(SG.sn_condenados)} tenía una condena. Las demás estaban procesadas, ` +
      `con la causa todavía en trámite, o en otra situación. No se cuentan las personas detenidas en comisarías ni las que tienen prisión domiciliaria.`;
  },
  // la parte sin condena (plan de mejora, etapa 4): cada servicio penitenciario provincial, o el país año por año
  "sin-condena": v => {
    if (v === "serie") return `En ${SG.sn_ini}, el ${pct(SG.sn_sin_ini)} de las personas privadas de libertad en las cárceles del país no tenía condena. ` +
      `En ${SG.sn_anio} fue el ${pct(SG.sn_sin)}${SG.sn_sin < 50 ? ", así que la mayoría tenía condena" : ""}. ` +
      `En el Servicio Penitenciario Federal, el ${pct(SG.sn_sin_spf)}.`;
    return `Al 31 de diciembre de ${SG.sn_anio}, ` + (SG.sn_sin_mitad ? `en ${SG.sn_sin_mitad} de los ${SG.sn_n_prov} servicios penitenciarios provinciales más de la mitad de las personas presas no tenía condena. `
      : `en ninguno de los ${SG.sn_n_prov} servicios penitenciarios provinciales más de la mitad de las personas presas estaba sin condena. `) +
      `La parte más alta fue la de ${SG.sn_sin_top[0]}, el ${pct(SG.sn_sin_top[1])}, y la más baja, la de ${SG.sn_sin_bajo[0]}, el ${pct(SG.sn_sin_bajo[1])}. ` +
      `En el Servicio Penitenciario Federal, que va aparte, el ${pct(SG.sn_sin_spf)}. La parte depende también de dónde aloja cada provincia a las personas procesadas: ` +
      `las que esperan juicio en una comisaría no se cuentan, así que una parte baja no quiere decir por sí sola que haya menos personas presas sin condena.`;
  },
  // ---- gobierno (etapa 25)
  "cuentas-nacion": v => {
    if (v === "gasto") return `En ${GBN.anio}, el ${pct(GBN.gasto_tipos[0][1])} del gasto primario de la Nación, el que no cuenta los intereses de la deuda, ` +
      `fue en ${inicialMin(GBN.gasto_tipos[0][0])}, el ${pct(GBN.gasto_tipos[1][1])} en ${inicialMin(GBN.gasto_tipos[1][0])} y el ${pct(GBN.gasto_tipos[2][1])} ` +
      `en ${inicialMin(GBN.gasto_tipos[2][0])}, según la Secretaría de Hacienda. Las transferencias no automáticas de la Nación a cada provincia están en Instituciones políticas, y los ` +
      `subsidios a la energía, en Energía.`;
    // la cifra destacada ya dice el resultado primario: el texto empieza por los ingresos y el gasto que lo forman
    return `En ${GBN.anio}, los ingresos del Sector Público Nacional fueron el ${pct(GBN.ingresos)} del PBI y el gasto sin los intereses de la deuda, el ` +
      `${pct(GBN.gasto)}. Después de pagar los intereses ` +
      `(${pct(GBN.intereses)} del PBI), el resultado financiero fue un ${sobra(GBN.financiero)} de ${pct(Math.abs(GBN.financiero))}, según la Secretaría ` +
      `de Hacienda. Desde ${GBN.desde}, el ${sobra(GBN.fin_min)} financiero más grande fue el de ${GBN.fin_min_anio}, ${pct(Math.abs(GBN.fin_min))} del PBI.` +
      (GBN.en_el_anio ? ` Hasta ${GBN.mes}, el resultado primario del año fue un ${sobra(GBN.ytd_primario)} de ${billones(Math.abs(GBN.ytd_primario))} corrientes, y el ` +
        `financiero, un ${sobra(GBN.ytd_financiero)} de ${billones(Math.abs(GBN.ytd_financiero))} corrientes.` : "");
  },
  recaudacion: v => {
    if (v === "anio") return `En ${GRT.anio}, la recaudación de impuestos nacionales fue el ${pct(GRT.pbi)} del PBI. Desde ${GRT.desde}, el valor más alto ` +
      `fue el de ${GRT.pbi_max_anio}, ${pct(GRT.pbi_max)}, y el más bajo, el de ${GRT.pbi_min_anio}, ${pct(GRT.pbi_min)}. Una parte de lo recaudado se reparte ` +
      `en forma automática con las provincias por la coparticipación.`;
    // la cifra destacada ya dice la parte del IVA (E11): el texto sigue con el total y los otros impuestos
    return `En los doce meses hasta ${GRT.doce_hasta}, la recaudación de impuestos nacionales sumó ${billones(GRT.doce_millones)} corrientes. Los aportes y ` +
      `contribuciones a la seguridad social fueron el ${pct(GRT.seguridad_social)} y Ganancias, el ${pct(GRT.ganancias)}. Los derechos de exportación ` +
      `aportaron el ${pct(GRT.exportacion)}. Entre enero y ${MESES[GRT.ytd.mes - 1]} de ${GRT.ytd.anio}, descontada la inflación, la recaudación ` +
      `${cambioPct(GRT.ytd.var)} frente a los mismos meses del año anterior.`;
  },
  // la cifra destacada ya dice la deuda como parte del PBI: el texto empieza por su monto en dólares
  deuda: () => `La deuda bruta de la Administración Central sumaba ${n0(GBD.usd_millones)} millones de dólares al ${GBD.fecha}, ` +
    `según la Secretaría de Finanzas, e incluye la que tienen otros organismos del propio Estado. A fin de ${GBD.anio} era el ${pct(GBD.pct_anio)} del PBI. Desde ${GBD.desde}, el valor más alto fue el de ` +
    `${GBD.max_anio}, ${pct(GBD.max)}, y el más bajo, el de ${GBD.min_anio}, ${pct(GBD.min)}. Como buena parte de la deuda está en moneda extranjera, el ` +
    `porcentaje sube cuando el peso se devalúa, aunque la deuda en dólares no cambie.`,
  "empleo-publico": v => {
    if (v === "nacion") return `En ${GBC.dot_mes}, la administración pública nacional, las empresas y las sociedades del Estado tenían ${n0(GBC.dot_total)} ` +
      `personas, según el INDEC: ${n0(GBC.dot_adm)} en la administración y ${n0(GBC.dot_emp)} en las empresas y sociedades. Desde ${GBC.dot_desde}, el primer ` +
      `mes de la serie, la cantidad de personas ${cambioPct(GBC.dot_var)}: eran ${n0(GBC.dot_total_ini)}.`;
    // la cifra destacada ya dice los cargos cada 1.000 habitantes del país: el texto empieza por el total
    return `En total, las administraciones de las provincias y de CABA tenían ${n0(GBC.cargos)} cargos ocupados en ${GBC.anio}, ` +
      `según la Dirección Nacional de Asuntos Provinciales. Cada 1.000 habitantes, iban de ${n1(GBC.bajo[1])} en ${GBC.bajo[0]} a ${n1(GBC.top[1])} en ${GBC.top[0]}` +
      `${conVeces(GBC.top[1], GBC.cada_1000)}. Cuenta cargos, no personas, y no incluye a los municipios ni a las empresas provinciales.`;
  },
  // la cifra destacada ya dice lo recaudado por habitante: el texto empieza por el total
  "impuestos-provinciales": () => `En total, las provincias y CABA recaudaron ${billones(GBP.millones)} de impuestos propios en ${GBP.anio}` + (GBP.faltan.length ? `, sin contar ${lista(GBP.faltan)}` : "") + `, ` +
    `según la Dirección Nacional de Asuntos Provinciales. El ${pct(GBP.iibb)} fue de ingresos brutos. La recaudación por habitante iba de ${n0(GBP.bajo[1])} pesos ` +
    `en ${GBP.bajo[0]} a ${n0(GBP.top[1])} en ${GBP.top[0]}${conVeces(GBP.top[1], GBP.pais)}.` +
    (GBP.faltan.length ? ` ${lista(GBP.faltan)} no ${GBP.faltan.length > 1 ? "tienen" : "tiene"} datos completos del año y no ${GBP.faltan.length > 1 ? "entran" : "entra"} en el total ni en el gráfico.` : ""),
  // la pobreza de las regiones y los aglomerados de la EPH (plan de mejora, etapa 4), con la advertencia del INDEC sobre la precisión
  "pobreza-aglomerados": v => {
    const C = PZA.cuidado, N = PZA.no_confiable;
    if (v === "region") return `En el ${PZA.semestre}, la pobreza iba del ${pct(PZA.reg_min[1])} en ${REG_ART[PZA.reg_min[0]]} al ${pct(PZA.reg_max[1])} en ` +
      `${REG_ART[PZA.reg_max[0]]}. En el total de los 31 aglomerados urbanos fue del ${pct(PZA.pais)}. Cada región cuenta solo sus aglomerados urbanos.`;
    // por provincia (31 de octubre de 2026, pedido del autor): un cálculo propio con los aglomerados de cada una, no un dato del INDEC
    if (v === "prov") return `En el ${PZA.semestre}, la pobreza en los aglomerados urbanos de cada provincia iba del ${pct(PZA.prov_min[1])} en ` +
      `${PZA.prov_min[0]} al ${pct(PZA.prov_max[1])} en ${PZA.prov_max[0]}, y le seguía ${PZA.prov_max2[0]}, con el ${pct(PZA.prov_max2[1])}. En el total de ` +
      `los 31 aglomerados fue del ${pct(PZA.pais)}. Mide solo las ciudades que releva la EPH, no el resto de cada provincia.` +
      (PZA.prov_varias.length ? ` ${lista(PZA.prov_varias.map(([p, n]) => `${p} (${n})`))} ${PZA.prov_varias.length > 1 ? "juntan" : "junta"} más de un aglomerado.` : "");
    return `En el ${PZA.semestre}, la pobreza iba del ${pct(PZA.ag_min[1])} en ${PZA.ag_min[0]} al ${pct(PZA.ag_max[1])} en ${PZA.ag_max[0]}. ` +
      `En el total de los 31 aglomerados urbanos fue del ${pct(PZA.pais)}. ` +
      (C.length ? `El INDEC pide leer con cuidado ${C.length > 1 ? "las estimaciones" : "la estimación"} de ${lista(C)}, que ${C.length > 1 ? "tienen" : "tiene"} un coeficiente de variación de entre 16% y 25%. ` : "") +
      (N.length ? `${N.length > 1 ? "Las" : "La"} de ${lista(N)} ${N.length > 1 ? "pasan" : "pasa"} de 25% y no ${N.length > 1 ? "son confiables" : "es confiable"}. ` : "") +
      `Dos ciudades con valores parecidos pueden no ser distintas.`;
  },
  // los empleadores (SRT, 27 de diciembre de 2026): por habitante, el cambio de un año o la serie del país. La cifra destacada ya dice el total
  empresas: v => v === "serie"
    ? `En ${EMR.mes} había ${n0(EMR.total)} empleadores con personal en el país, contra ${n0(EMR.total_prev)} un año antes. La cantidad más alta de la serie, que empieza en ` +
      `${EMR.ini}, fue de ${n0(EMR.max)}, en ${EMR.max_mes}. Los primeros años muestran también cómo se sumaban los empleadores a un sistema que recién empezaba.`
    : v === "var_12m"
    ? `Entre ${EMR.mes_prev} y ${EMR.mes}, la cantidad de empleadores del país ${signo(EMR.var)}: ${n0(Math.abs(EMR.dif))} ${EMR.dif < 0 ? "menos" : "más"}, contando a cada uno una sola vez. ` +
      `La cantidad ${emrDonde()}. ` + (EMR.var_min[1] < 0 ? `La mayor caída fue la de ${EMR.var_min[0]}, de ${pct(Math.abs(EMR.var_min[1]))}. ` : "") +
      (EMR.var_max[1] > 0 ? `El mayor aumento fue el de ${EMR.var_max[0]}, de ${pct(EMR.var_max[1])}. ` : "") + `Una baja no equivale a la misma cantidad de cierres.`
    : `Cada 1.000 habitantes, ${EMR.top} tenía ${n1(EMR.top_v)} empleadores${conVeces(EMR.top_v, EMR.pais_1000)}. Le seguía ${EMR.top2}, con ${n1(EMR.top2_v)}. ` +
      `${EMR.low} tenía ${n1(EMR.low_v)}${conVeces(EMR.low_v, EMR.pais_1000)}. En doce meses, la cantidad ${emrDonde()}.`,
  // por tamaño o por sector (plan de mejora, etapa 4): el país y la más alta y la más baja de cada medida
  "empresas-tamano": v => v === "sec"
    ? `En ${EM.anio}, el ${pct(EM.sec_servicios)} de las empresas privadas con empleados del país eran de servicios, el ${pct(EM.sec_comercio)} de comercio, ` +
      `el ${pct(EM.sec_industria)} de la industria, la minería y la energía, el ${pct(EM.sec_agro)} del agro y la pesca, y el ${pct(EM.sec_construccion)} de la ` +
      `construcción. El agro iba del ${pct(EM.agro_ext[1][1])} de las empresas en ${EM.agro_ext[1][0]} al ${pct(EM.agro_ext[0][1])} en ${EM.agro_ext[0][0]}.`
    : `En ${EM.anio}, el ${pct(EM.tam_micro)} de las empresas privadas de industria, comercio y servicios del país eran microempresas, el ${pct(EM.tam_pequenas)} ` +
      `pequeñas, el ${pct(EM.tam_medianas)} medianas y el ${pct(EM.tam_grandes)} grandes. Las microempresas iban del ${pct(EM.micro_ext[1][1])} en ` +
      `${EM.micro_ext[1][0]} al ${pct(EM.micro_ext[0][1])} en ${EM.micro_ext[0][0]}. El tamaño es el de toda la empresa: una grande puede tener pocas personas en una provincia.`,
  // la desocupación (plan de mejora, etapa 4): los 31 aglomerados de la EPH con el promedio de cuatro trimestres, o el total trimestre a trimestre
  desocupacion: v => v === "serie"
    ? `En el ${DSO.ultimo}, el ${pct(DSO.pais_ultimo)} de las personas que trabajaban o buscaban trabajo en los 31 aglomerados urbanos estaba desocupada` +
      (DSO.pais_anio_antes != null ? `, contra el ${pct(DSO.pais_anio_antes)} un año antes` : "") + `. La tasa más alta desde el ${DSO.ini} fue la del ` +
      `${DSO.pico[0]}, el ${pct(DSO.pico[1])}, y la más baja, la del ${DSO.piso[0]}, el ${pct(DSO.piso[1])}. Cada trimestre tiene sus temporadas de trabajo: ` +
      `conviene comparar con el mismo trimestre de otro año.`
    : `En ${DSO.trimestres}, en promedio, el ${pct(DSO.pais)} de las personas que trabajaban o buscaban trabajo en los 31 aglomerados urbanos estaba ` +
      `desocupada: buscaba trabajo y no conseguía. La tasa iba del ${pct(DSO.min[1])} en ${DSO.min[0]} al ${pct(DSO.max[1])} en ${DSO.max[0]}.`,
  // la coparticipación (plan de mejora, etapa 4): por habitante, solo con las jurisdicciones que tienen el año de la ficha (los pesos de
  // otro año no se comparan), o en % de los ingresos de cada una, con su año al lado del nombre si es otro
  coparticipacion: v => {
    const mill = v => `${n2(v / 1e6)} millones`, at = Object.entries(CPA.atrasadas), sin = at.length ? `, sin contar ${lista(at.map(([p]) => p))}` : "";
    if (v === "pct") return `En ${CPA.anio}, la coparticipación federal y los otros impuestos nacionales que se reparten por ley fueron el ${pct(CPA.pct_pais)} de los ` +
      `ingresos de las provincias y CABA juntas${sin}. En ${CPA.ini}, el ${pct(CPA.pct_pais_ini)}. En ${CPA.mas_mitad} de las 24 jurisdicciones fueron más de la mitad ` +
      `de sus ingresos. La parte más alta fue la de ${CPA.top_pct[0]}, el ${pct(CPA.top_pct[1])}, y la más baja, la de ${CPA.bajo_pct[0]}, el ${pct(CPA.bajo_pct[1])}.` +
      at.map(([p, a]) => ` ${p} todavía no publicó ${CPA.anio}: figura con ${a}.`).join("");
    return `En ${CPA.anio}, las provincias y CABA recibieron ${billones(CPA.millones)} por la coparticipación federal y otros impuestos nacionales que se ` +
      `reparten por ley${sin}: ${mill(CPA.pais_hab)} de pesos por habitante. El ${pct(CPA.federal)} fue coparticipación federal. Por habitante, iba de ` +
      `${mill(CPA.bajo_hab[1])} de pesos en ${CPA.bajo_hab[0]} a ${mill(CPA.top_hab[1])} en ${CPA.top_hab[0]}${conVeces(CPA.top_hab[1], CPA.pais_hab)}.` +
      at.map(([p, a]) => ` ${p} todavía no publicó ${CPA.anio}: está en la vista en % de sus ingresos, con ${a}, y no en esta, porque los pesos de ${a} no se comparan con los de ${CPA.anio}.`).join("");
  },
  // la deuda de cada provincia (plan de mejora, sección 10, 31 de octubre de 2026): por habitante, o por acreedor en % de la deuda. La que no
  // informó su deuda queda afuera de las dos vistas y el texto lo dice
  "deuda-provincias": v => {
    const f = DPR.faltan, n = 24 - f.length, nm = DPR.nacion_mitad;
    const sin = f.length ? `, sin contar ${lista(f)}, que no ${f.length > 1 ? "informaron" : "informó"} su deuda` : "";
    if (v === "acreedor") return `Al ${DPR.fecha_txt}, el ${pct(DPR.pct_bonos)} de la deuda de las provincias y CABA${sin ? sin + "," : ""} era en bonos, el ` +
      `${pct(DPR.pct_organismos)}, con organismos internacionales de crédito, el ${pct(DPR.pct_nacion)}, con el Gobierno nacional y sus fondos ` +
      `fiduciarios, y el ${pct(DPR.pct_bancos_otros)}, con bancos y otros acreedores. En ${DPR.bonos_mitad} de las ${n} jurisdicciones con datos, los ` +
      `bonos eran más de la mitad de su deuda.` + (nm.length ? ` ${lista(nm)} le ${nm.length > 1 ? "debían" : "debía"} más de la mitad a la Nación.` : "");
    return `Al ${DPR.fecha_txt}, las provincias y CABA debían ${billones(DPR.millones)}${sin}: ${pesosDeuda(DPR.pais_hab)} por habitante. La deuda ` +
      `por habitante iba de ${pesosDeuda(DPR.bajo[1])} en ${DPR.bajo[0]} a ${pesosDeuda(DPR.top[1])} en ${DPR.top[0]}${conVeces(DPR.top[1], DPR.pais_hab)}, ` +
      `y le seguía ${DPR.top2[0]}. ${DPR.mayor[0]} debía el ${pct(DPR.mayor[1])} del total. Una deuda alta por habitante no dice por sí sola si es ` +
      `mucha para la provincia: eso depende de sus ingresos y de los plazos para pagarla.`;
  },
  // las sociedades nuevas (plan de mejora, sección 10, 31 de octubre de 2026): por provincia en el último año completo, o la evolución del
  // país. La serie sale del registro de hoy, así que no se dice que un año fue el más alto
  sociedades: v => v === "serie"
    ? `En ${SOC.anio} se constituyeron ${n0(SOC.total)} sociedades comerciales en el país, y en ${SOC.anio - 1}, ${n0(SOC.total_ant)}. Las sociedades ` +
      `por acciones simplificadas (SAS), que existen desde 2017, fueron el ${pct(SOC.pct_sas)} en ${SOC.anio}. La serie sale del registro de ` +
      `${SOC.registro}: las sociedades que se dieron de baja pueden no estar, así que los años más viejos pueden quedar cortos.`
    : `En ${SOC.anio} se constituyeron ${n0(SOC.total)} sociedades comerciales en el país, ${n1(SOC.pais)} cada 100.000 habitantes, según el ` +
      `Registro Nacional de Sociedades. El ${pct(SOC.pct_sas)} fueron sociedades por acciones simplificadas (SAS). La cifra más alta por habitante ` +
      `fue la de ${SOC.top[0]}, con ${n1(SOC.top[1])}, y le seguía ${SOC.top2[0]}, con ${n1(SOC.top2[1])}. La más baja, la de ${SOC.bajo[0]}, con ` +
      `${n1(SOC.bajo[1])}.` + (SOC.top[0] === "CABA" ? ` CABA concentró el ${pct(SOC.caba_pct)} de las sociedades nuevas del país: se cuentan ` +
      `por su domicilio fiscal, que puede no ser donde trabajan.` : ""),
  // los médicos por provincia (plan de mejora, sección 10, 31 de octubre de 2026): los activos o los habilitados, cada 10.000 habitantes
  // la distancia de las escuelas rurales al hospital público más cercano (9 de noviembre de 2026): la mediana del país y de los extremos, entre
  // las provincias con suficientes escuelas rurales (las que tienen pocas se nombran aparte)
  "distancia-hospital": v => v === "terapia"
    ? `Hasta el hospital público con terapia intensiva más cercano, la mitad de las escuelas rurales del país queda a más de ${n1(DHO.pais_ti)} km en ` +
      `línea recta, y el ${pct(DHO.pct_ti_100)}, a más de 100 km. Las distancias más largas son las de ${DHO.top_ti[0]} (${n1(DHO.top_ti[1])} km) ` +
      `${yE(DHO.top2_ti[0])} (${n1(DHO.top2_ti[1])} km), y la más corta, la de ${DHO.bajo_ti[0]} (${n1(DHO.bajo_ti[1])} km).`
    : `La mitad de las ${n0(DHO.rurales)} escuelas rurales del país queda a más de ${n1(DHO.pais)} km en línea recta del hospital público con ` +
      `internación más cercano, y el ${pct(DHO.pct_20)}, a más de 20 km. Las distancias más largas son las de ${DHO.top[0]} (${n1(DHO.top[1])} km) ` +
      `${yE(DHO.top2[0])} (${n1(DHO.top2[1])} km), y la más corta, la de ${DHO.bajo[0]} (${n1(DHO.bajo[1])} km).` +
      (DHO.pocas.length ? ` ${lista(DHO.pocas.map(x => x[0]))} ${DHO.pocas.length > 1 ? "tienen" : "tiene"} muy pocas escuelas rurales ` +
        `(${lista(DHO.pocas.map(x => n0(x[1])))}), y con tan pocas, una sola cambia la mediana.` : ""),
  // las escuelas primarias cada 1.000 chicos de 5 a 14 años (9 de noviembre de 2026): las dos cifras más altas y las dos más bajas (con una sola
  // cifra, si quedan iguales al redondear), y la parte rural de las primarias de la provincia con más escuelas por chico y de la que tiene
  // menos. Corto, para que en 1440 entre entero, sin "Ver más", con la oración de la parte rural a la vista
  "escuelas-primarias": () => {
    const dos = (a, b) => n1(a[1]) === n1(b[1]) ? `${n1(a[1])} en ${a[0]} ${yE(b[0])}` : `${n1(a[1])} en ${a[0]} ${yE(`${n1(b[1])} en ${b[0]}`)}`;
    return `En ${ESP.fecha} había ${n0(ESP.primarias)} escuelas primarias en el país, ${n1(ESP.pais)} cada 1.000 chicos de 5 a 14 años. Van de ` +
      `${dos(ESP.top, ESP.top2)} a ${dos(ESP.bajo2, ESP.bajo)}. La relación con la parte rural de las primarias es ${fuerza(ESP.r)}: en ` +
      `${ESP.rural_top[0]} es rural el ${pct(ESP.rural_top[1])}, y en ${ESP.rural_bajo[0]}, el ${pct(ESP.rural_bajo[1])}.`;
  },
  // las escuelas secundarias por chico (pedido del autor del 14 de noviembre de 2026): igual que las primarias, con lo que cambia de una
  // provincia a otra la forma de registrar las secundarias rurales
  "escuelas-secundarias": () => {
    const dos = (a, b) => n1(a[1]) === n1(b[1]) ? `${n1(a[1])} en ${a[0]} ${yE(b[0])}` : `${n1(a[1])} en ${a[0]} ${yE(`${n1(b[1])} en ${b[0]}`)}`;
    return `En ${ESS.fecha} había ${n0(ESS.secundarias)} escuelas secundarias en el país. Van de ${dos(ESS.top, ESS.top2)} a ` +
      `${dos(ESS.bajo2, ESS.bajo)} cada 1.000 chicos de 12 a 17 años. Por cada escuela primaria hay ${n2(ESS.por_primaria_min[1])} secundarias en ` +
      `${ESS.por_primaria_min[0]} y ${n2(ESS.por_primaria_max[1])} en ${ESS.por_primaria_max[0]}: depende también de cómo registra cada provincia ` +
      `sus escuelas rurales.`;
  },
  // los hospitales públicos por provincia (9 de noviembre de 2026): las dos cifras más altas y las dos más bajas, o la de terapia intensiva
  hospitales: v => v === "terapia"
    ? `En ${HSP.fecha} había ${n0(HSP.con_terapia)} hospitales públicos con terapia intensiva en el país, ${n1(HSP.pais_ti)} cada 100.000 habitantes: ` +
      `el ${pct(HSP.pct_terapia)} de los hospitales públicos con internación. La cifra más alta es la de ${HSP.top_ti[0]}, ${n1(HSP.top_ti[1])}, y la ` +
      `más baja, la de ${HSP.bajo_ti[0]}, ${n1(HSP.bajo_ti[1])}.`
    : `En ${HSP.fecha} había ${n0(HSP.hospitales)} hospitales públicos con internación en el país, ${n1(HSP.pais)} cada 100.000 habitantes. Las ` +
      `cifras más altas son las de ${HSP.top[0]} (${n1(HSP.top[1])}) ${yE(HSP.top2[0])} (${n1(HSP.top2[1])}), y las más bajas, las de ` +
      `${HSP.bajo[0]} (${n1(HSP.bajo[1])}) ${yE(HSP.bajo2[0])} (${n1(HSP.bajo2[1])}). Cuenta hospitales, no camas: una provincia con muchos ` +
      `hospitales chicos queda arriba de una con pocos y grandes.`,
  medicos: v => v === "habilitados"
    ? `A fines de ${MDC.anio} había ${n0(MDC.habilitados)} médicos habilitados en el país, ${n1(MDC.pais_hab)} cada 10.000 habitantes. El ` +
      `${pct(MDC.pct_activos)} estaba activo. La parte de habilitados sin actividad fue mayor en ${MDC.inactivos_max[0]}, el ${pct(MDC.inactivos_max[1])}` +
      (MDC.inactivos_max[0] === "CABA" ? ", según el OFETHuS sobre todo por médicos extranjeros que emigraron." : ".")
    : `A fines de ${MDC.anio} había ${n0(MDC.activos)} médicos activos en el país, ${n1(MDC.pais)} cada 10.000 habitantes. La cifra más alta fue ` +
      `la de ${MDC.top[0]}, con ${n1(MDC.top[1])}, y le seguía ${MDC.top2[0]}, con ${n1(MDC.top2[1])}. Las más bajas, las de ${MDC.bajo[0]}, con ` +
      `${n1(MDC.bajo[1])}, y ${MDC.bajo2[0]}, con ${n1(MDC.bajo2[1])}.`,
  // la cobertura del suelo (plan de mejora, sección 10, 31 de octubre de 2026): la vegetación natural o los bosques, en % de la superficie
  "cobertura-suelo": v => v === "bosque"
    ? `En ${MBS.ini}, los bosques cubrían el ${pct(MBS.bos_ini)} de la superficie del país, según MapBiomas, y en ${MBS.fin}, el ${pct(MBS.bos)}: ` +
      `${n1(MBS.bos_perdida_mha)} millones de hectáreas menos. La provincia que más perdió fue ${MBS.bos_top[0]}: ${n1(MBS.bos_top[1])} millones de ` +
      `hectáreas, el ${pct(MBS.bos_top[2])} de los bosques que tenía en ${MBS.ini}.`
    : `En ${MBS.ini}, la vegetación natural (bosques, arbustales, pastizales y turberas) cubría el ${pct(MBS.nat_ini)} de la superficie del país, ` +
      `según MapBiomas, y en ${MBS.fin}, el ${pct(MBS.nat)}: ${n1(MBS.nat_perdida_mha)} millones de hectáreas menos. Las provincias que más perdieron ` +
      `fueron ${MBS.top[0][0]}, del ${pct(MBS.top[0][1])} al ${pct(MBS.top[0][2])} de su superficie, y ${MBS.top[1][0]}, del ${pct(MBS.top[1][1])} al ` +
      `${pct(MBS.top[1][2])}.` + (MBS.ganaron.length ? ` En ${lista(MBS.ganaron)}, la parte con vegetación natural creció.` : ""),
  // la telefonía fija (plan de mejora, sección 10, 31 de octubre de 2026): por provincia en el último trimestre, o la evolución del país
  telefonia: v => v === "serie"
    ? `En el ${TF.ini_trim} había ${n1(TF.pais_ini)} accesos de telefonía fija cada 100 hogares en el país, y en el ${TF.trim}, ${n1(TF.pais)}. ` +
      `Cada 100 habitantes, de ${n1(TF.pais_hab_ini)} a ${n1(TF.pais_hab)}.`
    : `En el ${TF.trim}, había ${n1(TF.pais)} accesos de telefonía fija cada 100 hogares en todo el país. La cifra más alta fue la de ${TF.top[0]}, ` +
      `con ${n1(TF.top[1])}, y le seguía ${TF.top2[0]}, con ${n1(TF.top2[1])}. La más baja, la de ${TF.bajo[0]}, con ${n1(TF.bajo[1])}. Desde el ` +
      `${TF.ini_trim}, bajó en ${TF.bajaron === 24 ? "las 24 jurisdicciones" : `${TF.bajaron} de las 24 jurisdicciones`}.`,
  // la factura de luz (fuentes nuevas aprobadas por el autor el 14 de noviembre de 2026): la cifra destacada dice la parte del salario mínimo
  // para 250 kWh, el texto da los pesos, cómo era antes y el congelamiento
  "tarifa-luz": c => `En ${ENR.mes}, sin impuestos, una casa que consume ${c} kWh por mes pagaba ${n0(ENR["f" + c])} pesos de luz sin subsidio` +
    (ENR["s" + c] ? ` y ${n0(ENR["s" + c])} con subsidio` : "") +
    // con 250 kWh, la parte del salario mínimo ya la dice la cifra destacada
    (c === "250" ? ". En " : `, el ${pct(ENR["pct" + c])} del salario mínimo sin subsidio. En `) + `${ENR.smvm_desde}, sin subsidio, era ` +
    `el ${pct(ENR["pct_ini" + c])}. Entre ${ENR.congelada[0]} y ${ENR.congelada[1]} la factura de 250 kWh no cambió, y con la inflación ` +
    `su parte del salario mínimo cayó hasta ${pct(ENR.min[1])} en ${ENR.min[0]}. Desde entonces volvió a subir.`,
  // la TV paga (fuentes nuevas aprobadas por el autor el 14 de noviembre de 2026): por provincia en el último trimestre, o la evolución del país
  "tv-paga": v => v === "serie"
    ? `En el ${TVP.ini_trim} había en el país ${n1(TVP.pais_ini)} accesos de TV por suscripción cada 100 hogares y ${n1(TVP.sat_ini)} de TV satelital. ` +
      `En el ${TVP.trim}, ${n1(TVP.pais)} y ${n1(TVP.sat)}.`
    : `La cifra más alta fue la de ${TVP.top[0]}, con ${n1(TVP.top[1])} accesos de TV por suscripción cada 100 hogares, y le seguía ${TVP.top2[0]}, ` +
      `con ${n1(TVP.top2[1])}. La más baja, la de ${TVP.bajo[0]}, con ${n1(TVP.bajo[1])}. Desde el ${TVP.ini_prov_trim}, bajó en ` +
      `${TVP.bajaron === 24 ? "las 24 jurisdicciones" : `${TVP.bajaron} de las 24 jurisdicciones`}. La TV satelital suma ${n1(TVP.sat)} cada 100 hogares en el país.`,
  // el abandono y la repitencia en la secundaria (plan de mejora, sección 10, 31 de octubre de 2026): por provincia en el último ciclo, o la
  // evolución del país. La caída del último ciclo no se cuenta sin el cambio de régimen de Buenos Aires
  abandono: v => {
    const rg = ABN.regimen_v, reg = lista(ABN.regimen);
    if (v === "serie") return `En ${ABN.ini}, el ${pct(ABN.pais_ini)} de los alumnos de la secundaria del país no se volvió a matricular al año siguiente ` +
      `y el ${pct(ABN.rep_pais_ini)} repitió. En ${ABN.anio}, el ${pct(ABN.pais)} y el ${pct(ABN.rep_pais)}. En 2020, con la escuela a distancia por ` +
      `la pandemia, el abandono fue del ${pct(ABN.pandemia)} y la repitencia, del ${pct(ABN.rep_pandemia)}.` +
      (rg.length ? ` La baja del último ciclo incluye el régimen académico nuevo de ${reg}, que según la fuente puede incidir en el total del país.` : "");
    if (v === "rep") return `De los alumnos de la secundaria de ${ABN.rep_anio}, el ${pct(ABN.rep_pais)} repitió el año en ${ABN.rep_sig}, en todo el ` +
      `país. La repitencia más alta fue la de ${ABN.rep_top[0]}, el ${pct(ABN.rep_top[1])}, y la más baja, la de ${ABN.rep_bajo[0]}, el ${pct(ABN.rep_bajo[1])}.` +
      rg.map(([p, , , r, ra]) => ` ${p} no entra en la comparación: con su régimen académico nuevo cuenta como repitientes solo a los alumnos que no ` +
        `aprobaron ninguna materia, así que su ${pct(r)} no se compara con las demás ni con su ${pct(ra)} de ${ABN.rep_anio - 1}.`).join("") +
      (rg.length ? ` Ese cambio también pesa en el total del país.` : "");
    return `De los alumnos de la secundaria de ${ABN.anio}, el ${pct(ABN.pais)} no se volvió a matricular en ${ABN.sig}, en todo el país. El abandono ` +
      `más alto fue el de ${ABN.top[0]}, el ${pct(ABN.top[1])}, y le seguía ${ABN.top2[0]}, con el ${pct(ABN.top2[1])}. El más bajo, el de ` +
      `${ABN.bajo[0]}, el ${pct(ABN.bajo[1])}.` + (ABN.arriba_10.length ? ` En ${ABN.arriba_10.length} jurisdicciones fue del 10% o más.` : "") +
      rg.map(([p, a]) => ` ${p} cuenta a sus alumnos con un régimen académico nuevo desde ${ABN.anio}: según la fuente, eso puede incidir en su ` +
        `abandono, el ${pct(a)}, y en el del país.`).join("");
  },
  // refugio (etapa 26): las solicitudes y las personas reconocidas de la CONARE, y las personas refugiadas y solicitantes de asilo de ACNUR
  refugio: v => {
    if (v === "nacionalidad") return `En ${MGR.anio}, las nacionalidades con más solicitudes de refugio fueron la ${MGR.top[0][0].toLowerCase()}, con ` +
      `${n0(MGR.top[0][1])}, la ${MGR.top[1][0].toLowerCase()}, con ${n0(MGR.top[1][1])}, y la ${MGR.top[2][0].toLowerCase()}, con ${n0(MGR.top[2][1])}, ` +
      `según la Comisión Nacional para los Refugiados (CONARE).`;
    if (v === "acnur") {
      const A = MGR.acnur, F = MGR.afuera;
      return `Según ACNUR, la agencia de las Naciones Unidas para los refugiados, que reúne las cifras de cada gobierno, a fines de ${A.anio} vivían en la Argentina ${n0(A.refugiados)} personas refugiadas y ` +
        `${n0(A.solicitantes)} solicitantes de asilo. ACNUR cuenta aparte a ${n0(A.otras)} personas${A.otras_todas && A.otras_origen === "Venezuela" ? " venezolanas" : ""} ` +
        `que no figuran como refugiadas ni como solicitantes pero que probablemente necesitan protección internacional. A la vez, ${n0(F.refugiados)} personas ` +
        `de origen argentino eran refugiadas y ${n0(F.solicitantes)} solicitaban asilo en otros países, sobre todo en ${lista(F.destinos)}.`;
    }
    // la cifra destacada ya dice las solicitudes del último año: el texto empieza por cómo cambiaron frente al anterior
    return `En ${MGR.anio}, las solicitudes de reconocimiento de la condición de persona refugiada ante la Comisión Nacional para los Refugiados (CONARE) ` +
      `${cambioPl((MGR.solicitudes / MGR.sol_ant - 1) * 100)} frente a las ${n0(MGR.sol_ant)} de ${MGR.anio - 1}. El año con ` +
      `más solicitudes desde ${MGR.ini} fue ${MGR.max_anio}, con ${n0(MGR.max)}. En ${MGR.anio}, la CONARE reconoció como refugiadas a ` +
      `${n0(MGR.reconocidas)} personas, contra ${n0(MGR.rec_ant)} en ${MGR.anio - 1}.`;
  },
  // ventas en supermercados (etapa 26): el país con el índice del INDEC, y cada provincia con sus ventas llevadas a pesos de igual valor con
  // el índice de precios de su región
  supermercados: v => {
    // la cifra destacada es la de la vista por provincia (E11): esta vista dice el último mes y los doce meses con el índice del INDEC
    if (v === "mes") return `En ${ESU.mes}, las ventas ${ESU.interanual < 0 ? "cayeron" : "crecieron"} ${pct(Math.abs(ESU.interanual))} frente a ${ESU.mes_ant}, ` +
      `y en los doce meses hasta ${ESU.mes}, ${ESU.doce < 0 ? "cayeron" : "crecieron"} ${pct(Math.abs(ESU.doce))} frente a los doce anteriores, según el índice del INDEC. ` +
      (ESU.vs_max < 0 ? `Sin la estacionalidad, están ${pct(Math.abs(ESU.vs_max))} por debajo de ${ESU.max_mes}, el mes más alto de la serie, que empieza en ${ESU.desde}.`
        : `Sin la estacionalidad, están en el nivel más alto de la serie, que empieza en ${ESU.desde}.`);
    const P = ESU.prov;
    // la cifra destacada ya dice el país en los doce meses (E11): el texto empieza por las provincias
    return `Descontada la inflación de cada región, con datos del INDEC, ` + (P.suben && P.bajan
        ? `las ventas subieron en ${P.suben} jurisdicciones y bajaron en ${P.bajan} en los doce meses hasta ${ESU.mes}: la variación fue de ${conSigno(P.top[1])} en ${P.top[0]} a ${conSigno(P.bajo[1])} en ${P.bajo[0]}.`
        : `las ventas ${P.suben ? "subieron" : "bajaron"} en todas las jurisdicciones en los doce meses hasta ${ESU.mes}, de ${conSigno(P.bajo[1])} en ${P.bajo[0]} a ${conSigno(P.top[1])} en ${P.top[0]}.`);
  },
  // ---- migraciones (etapa 25)
  "nacidos-otro-pais": v => {
    // vista Mapa (etapa 26): los tres departamentos más altos entre los de 10.000 habitantes o más
    if (v === "mapa") return `Por departamento, entre los de ${n0(MGP.min_pob)} habitantes o más, la parte de la población nacida en otro país es más ` +
      `alta en ${depsTop(MGP.top)}. En ${MGP.menos_1} de los ${MGP.n} departamentos del país, menos del 1% de la población nació en otro país.`;
    if (v === "pais") return `Los países de nacimiento más frecuentes de las personas nacidas en otro país que vivían en la Argentina en 2022 eran ` +
      `${lista(MGC.paises.slice(0, 3).map(p => `${p[0]} (${pct(p[2])})`))}, según el Censo. Las nacidas en países limítrofes eran el ${pct(MGC.limitrofes_pct)} ` +
      `de las que declararon su país, y las nacidas en Europa, el ${pct(MGC.europa_pct)}. El ${pct(MGC.no_declarado_pct)} no declaró su país de nacimiento.`;
    // la cifra destacada ya dice la parte de la población del país: el texto empieza por cuántas personas son
    return `En el Censo 2022, ${n0(MGC.personas)} personas que vivían en el país habían nacido en otro país. La parte de la población nacida en otro país ` +
      `era más alta en ${MGC.top[0]}, ${pct(MGC.top[1])}${conVeces(MGC.top[1], MGC.pct)}, y más baja en ${lista(MGC.bajos[0])}, ${pct(MGC.bajos[1])}. ` +
      `${MGC.paises[0][0]}, el país de nacimiento más frecuente en el total, era también el primero en ${MGC.primer_pais_n} de las 24 jurisdicciones` +
      // E13 (27 de octubre de 2026): si otro país es el primero en más jurisdicciones, se dice (con el Censo 2022, Chile en 8)
      (MGC.primer_pais_mas[0][1] > MGC.primer_pais_n ? `, y ${MGC.primer_pais_mas[0][0]}, en ${MGC.primer_pais_mas[0][1]}, más que ningún otro país.` : ".");
  },
  "migracion-interna": v => v === "mapa" ? `Por departamento, entre los de ${n0(MGP.min_pob)} habitantes o más, la parte de la población nacida en ` +
    `otra provincia es más alta en ${depsTop(MGP.otra_top)}.` +
    (MGP.otra_mitad ? ` En ${MGP.otra_mitad} de los ${MGP.n} departamentos del país, más de la mitad de la población nació en otra provincia.` : "")
    // la cifra destacada ya dice la parte de la población del país: el texto empieza por cuántas personas son
    : `En el Censo 2022, ${n0(MGC.otra_personas)} personas que vivían en el país habían nacido en otra provincia. ` +
    `En proporción a la población de cada provincia, la parte más alta era la de ${MGC.otra_top[0]}` + (MGC.otra_top[1] > 50 ? `, donde más de la mitad había nacido en otra ` +
    `provincia (${pct(MGC.otra_top[1])})` : `, con el ${pct(MGC.otra_top[1])}`) + `, y la más baja, la de ${lista(MGC.otra_bajos[0])}, con el ${pct(MGC.otra_bajos[1])}. ` +
    `En todo el país, el ${pct(MGC.pct)} había nacido en otro país.`,
  "migracion-historia": () => {
    const lim = T.migracion_censos.map(r => r.limitrofes_pct).filter(v => v != null);
    // la cifra destacada ya dice la parte del censo de 1914: el texto no la repite
    return `En el primer censo nacional, el de ${MGH.ini}, el ${pct(MGH.ini_pct)} de la población había nacido en otro país. Después del censo de ` +
      `${MGH.max_anio}, esa parte bajó: en el Censo 2022 fue el ${pct(MGC.pct)}. Las personas nacidas en países limítrofes ` +
      `fueron en todos los censos entre el ${pct(d3.min(lim))} y el ${pct(d3.max(lim))} de la población. Hasta el censo de 1980, la mayoría de las personas ` +
      `nacidas en otro país venía de Europa, y desde el de 1991, de los países limítrofes: en 2022, el ${pct(MGC.limitrofes_pct)} de las que declararon su país.`;
  },
  radicaciones: v => {
    if (v === "nacionalidad") return `En ${MGD.anio}, las nacionalidades con más residencias otorgadas fueron ${lista(MGD.top.map(t => `la ${t[0].toLowerCase()} ` +
      `(${pct(t[2])})`))}. La Dirección Nacional de Migraciones no publica las residencias por provincia.`;
    // la cifra destacada ya dice las residencias del último año: el texto empieza por cómo cambiaron frente al anterior
    return `En ${MGD.anio}, la Dirección Nacional de Migraciones otorgó ${n0(MGD.permanentes)} residencias permanentes y ${n0(MGD.temporarias)} temporarias, ` +
      `${pct(Math.abs(MGD.var))} ${MGD.var < 0 ? "menos" : "más"} que en el año anterior. Desde ` +
      `${MGD.desde}, el año con más fue ${MGD.max_anio}, con ${n0(MGD.max)}, y el que menos, ${MGD.min_anio}, con ${n0(MGD.min)}` +
      (MGD.min_anio === 2020 ? ", el año de la pandemia." : ".");
  },
  "argentinos-exterior": v => {
    if (v === "pais") return `A mediados de ${MGO.anio}, los destinos más frecuentes de las personas nacidas en la Argentina que vivían en otro país eran ` +
      `${lista(MGO.top.slice(0, 3).map(t => `${t[0]} (${pct(t[2])})`))}, según la estimación de las Naciones Unidas.`;
    // la cifra destacada ya dice las personas del último año: el texto empieza por los años anteriores
    return `Según la estimación de las Naciones Unidas, en ${MGO.desde} vivían en otro país ${n0(MGO.personas_ini)} personas nacidas en la Argentina, ` +
      `y en ${MGO.anio_ant}, ${n0(MGO.personas_ant)}. A mediados de ${MGO.anio} eran ${n1(MGO.personas / MGO.personas_ini)} veces las de ${MGO.desde}.`;
  },
  // ---- economía y precios (etapa 25): todo del INDEC
  inflacion: v => {
    // F8 (plan de mejora, 1 de noviembre de 2026): actualizar un monto por la inflación de la región, con las series del INDEC desde diciembre de 2016
    if (v === "monto") return `Elegí un monto, el mes en que lo tenías y la región: la calculadora dice cuántos pesos de ${EIP.mes} hacen falta para comprar ` +
      `lo mismo, según el índice de precios al consumidor del INDEC de esa región. Las series de las regiones empiezan en diciembre de 2016. Las regiones ` +
      `del INDEC son grupos de ciudades donde se relevan los precios, no provincias.`;
    if (v === "mes") return `En ${EIP.mes}, el índice de precios al consumidor del país ${cambioPct(EIP.mensual)} frente al mes anterior, según el INDEC. ` +
      `Desde ${EIP.m_desde}, la suba de un mes más alta fue la de ${EIP.m_max_mes}, ${pct(EIP.m_max)}, y la más baja, la de ${EIP.m_min_mes}, ${pct(EIP.m_min)}.`;
    if (v === "region") return `En los doce meses hasta ${EIP.mes}, los precios subieron más en ${REG_ART[EIP.reg_max[0]]}, ${pct(EIP.reg_max[1])}, y menos en ` +
      `${REG_ART[EIP.reg_min[0]]}, ${pct(EIP.reg_min[1])}. En todo el país, ${pct(EIP.interanual)}. Las regiones del INDEC son grupos de ciudades donde se relevan ` +
      `los precios, no provincias.`;
    const dic = EIP.periodo.endsWith("-12");
    // la cifra destacada ya dice la inflación de doce meses: el texto empieza por la del último mes
    return `En ${EIP.mes}, frente al mes anterior, el índice de precios al consumidor del país ${cambioPct(EIP.mensual)}, según el INDEC. ` + (dic ? "" : `En lo que va del año, ${cambioPct(EIP.en_el_anio)}, y en ${EIP.anio_ult}, de diciembre a diciembre, ` +
      `la inflación fue de ${pct(EIP.anual)}. `) + `Desde ${EIP.ia_desde}, la variación en doce meses más alta fue la de ${EIP.ia_max_mes}, ${pct(EIP.ia_max)}, ` +
      `y la más baja, la de ${EIP.ia_min_mes}, ${pct(EIP.ia_min)}. Por región, en los doce meses hasta ${EIP.mes}, los precios subieron de ${pct(EIP.reg_min[1])} en ${REG_ART[EIP.reg_min[0]]} a ${pct(EIP.reg_max[1])} en ${REG_ART[EIP.reg_max[0]]}.`;
  },
  "inflacion-rubros": v => {
    // F10 (plan de mejora, 1 de noviembre de 2026): la inflación de doce meses con los pesos de cada persona
    if (v === "tu") return `Elegí la región y cuánto de tu gasto va a cada rubro: la calculadora dice cuánto subieron tus precios en los doce meses ` +
      `hasta ${EIP.mes}. Arranca con los pesos que usa el INDEC en esa región, así da la inflación oficial: si gastás más en alquiler, transporte o ` +
      `salud que lo que supone el índice, tu inflación puede ser otra. Los porcentajes no tienen que sumar 100: se reparten en proporción.`;
    if (v === "categoria") return `En los doce meses hasta ${EIP.mes}, según el INDEC, los precios regulados ${cambioPl(EIP.regulados)}, los estacionales ${cambioPl(EIP.estacionales)} ` +
      `y los demás, que forman la inflación núcleo, ${cambioPl(EIP.nucleo)}. Los regulados son los que están sujetos a regulación o tienen un alto componente de impuestos, y los estacionales, los que cambian con la temporada. ` +
      `Los precios de los servicios ${cambioPl(EIP.servicios)} y los de los bienes, ${pct(EIP.bienes)}. El nivel ` +
      `general, ${pct(EIP.interanual)}.`;
    // la cifra destacada ya dice el rubro que más subió: el texto empieza por el de la suba más baja
    return `El rubro con la suba más baja fue ${inicialMin(EIP.div_min[0])}, ${pct(EIP.div_min[1])}, según el INDEC.` + (/^Alimentos/.test(EIP.div_max[0] + EIP.div_min[0]) ? "" :
      ` Los alimentos y las bebidas no alcohólicas ${cambioPl(EIP.div_alim)}.`) + ` El nivel general, ${pct(EIP.interanual)}.`;
  },
  canastas: v => {
    // la cifra destacada ya dice la canasta básica total del hogar: el texto dice qué hogar es y empieza por la línea de indigencia
    const base = `La canasta básica total marca la línea de pobreza. El hogar de referencia del INDEC lo forman un varón de 35 años, una mujer de 31, ` +
      `un hijo de 6 y una hija de 8. Para no quedar bajo la línea de indigencia, ese hogar del Gran Buenos Aires necesitaba ${n0(ECB.cba_hogar)} pesos ` +
      `por mes en ${ECB.mes}, el valor de su canasta básica alimentaria. `;
    if (v === "precios") return base + `En los doce meses hasta ${ECB.mes}, la canasta básica total ${cambioPct(ECB.ia_cbt)}, la alimentaria ${cambioPct(ECB.ia_cba)} ` +
      `y el nivel general de precios del Gran Buenos Aires, ${pct(ECB.ia_ipc_gba)}.`;
    return base + `El gráfico muestra la canasta por adulto equivalente, las necesidades de un varón adulto de actividad moderada: en ${ECB.reg_mes}, el último mes del informe semestral del INDEC, la canasta básica total iba de ` +
      `${n0(ECB.reg_min[1])} pesos en ${REG_ART[ECB.reg_min[0]]} a ${n0(ECB.reg_max[1])} en ${REG_ART[ECB.reg_max[0]]}.`;
  },
  // la cifra destacada ya dice la variación de toda la industria: el texto sigue por las ramas, la minería o el camino desde el primer mes
  industria: v => {
    if (v === "mineria") return `En ${IND.mes}, frente a ${IND.mes_ant}, la producción minera ${cambioPct(IND.min_ia)}, según el índice del INDEC. ` +
      listaY(IND.grupos.map(([g, x], i) => `${i ? g.charAt(0).toLowerCase() + g.slice(1) : g} ${cambioPct(x)}`)) + ".";
    const lado = x => `${pct(Math.abs(x))} ${x < 0 ? "por debajo" : "por encima"}`;
    if (v === "mes") return `Sin el efecto de la época del año, en ${IND.ult_mes} la producción de la industria estaba ${lado(IND.ind_base)} de ` +
      `${IND.base}, y la de la minería, ${lado(IND.min_base)}.`;
    const rama = ([r, x]) => `${r.toLowerCase()}, ${pct(Math.abs(x))}`;
    return `${IND.suben === 0 ? "Ninguna" : IND.suben} de las ${IND.n_ramas} ramas de la industria produjo más que en ${IND.mes_ant}. ` +
      (IND.max[1] > 0 ? `La que más creció fue ${rama(IND.max)}` : `La que menos cayó fue ${rama(IND.max)}`) +
      (IND.min[1] < 0 ? `, y la que más cayó, ${rama(IND.min)}.` : `, y la que menos creció, ${rama(IND.min)}.`) +
      ` En lo que va del año, la industria ${cambioPct(IND.acum)} frente a los mismos meses del año anterior.`;
  },
  // socios comerciales (3 de noviembre de 2026). La cifra destacada ya dice el mayor déficit: el texto sigue por los totales y el mayor superávit,
  // o por los primeros destinos u orígenes
  socios: v => {
    const S = SX.socios, sp = T.comercio_socios.find(r => r.tipo === "sin_pais");
    const prim = k => [...S.top].sort((a, b) => b[k] - a[k]).slice(0, 3);
    if (v === "exporta") { const [a, b, c] = prim("e");
      return `Entre ${S.desde} y ${S.hasta}, el primer destino de las exportaciones de bienes fue ${a.n}, con ${n0(a.e)} millones de dólares, el ` +
        `${pct(a.e / S.expo * 100)} del total. Le siguieron ${b.n} (${pct(b.e / S.expo * 100)}) ${yE(c.n)} (${pct(c.e / S.expo * 100)}). Otros ` +
        `${n0(S.sin_pais)} millones, el ${pct(S.sin_pais_pct)}, se exportaron sin país informado, por el secreto estadístico.`; }
    if (v === "importa") { const [a, b, c] = prim("i");
      return `Entre ${S.desde} y ${S.hasta}, el primer origen de las importaciones de bienes fue ${a.n}, con ${n0(a.i)} millones de dólares, el ` +
        `${pct(a.i / S.impo * 100)} del total. Le siguieron ${b.n} (${pct(b.i / S.impo * 100)}) ${yE(c.n)} (${pct(c.i / S.impo * 100)}).` +
        (sp && sp.importaciones / S.impo >= .005 ? ` El ${pct(sp.importaciones / S.impo * 100)} no tiene país de origen informado.` : ""); }
    return `Entre ${S.desde} y ${S.hasta}, la Argentina exportó ${n0(S.expo)} millones de dólares en bienes e importó ${n0(S.impo)} millones. ` +
      `Con ${S.n_sup} de sus ${S.n} principales socios vendió más de lo que compró, y el mayor saldo a favor fue con ${S.sup[0]}: ${n0(S.sup[1])} millones. ` +
      `El ${pct(S.sin_pais_pct)} de lo exportado no tiene país informado, así que lo vendido a cada país, y su saldo, pueden ser más altos que lo que se ve.`;
  },
  "socios-hist": v => {
    // en las importaciones, la cifra destacada ya dice la parte del país que más creció en el último año: el texto no la repite
    const H = SX.socios_hist, imp = v !== "exporta", ser = imp ? H.importa : H.exporta, p1 = ser[0];
    const clave = H.importa.reduce((m, x) => x.p1 - x.p0 > m.p1 - m.p0 ? x : m);
    const parte = (k, xs = ser) => lista(xs.map(s => `${s.lab} ${pct(s[k])}`));
    const base = `Parte de cada país en lo que ${imp ? "importó" : "exportó"} la Argentina: en ${H.desde}, ${parte("p0")}. ` +
      `En ${H.anio}, ${imp ? parte("p1", ser.filter(s => s !== clave)) : parte("p1")}. `;
    const alto = `El punto más alto de ${p1.lab} fue en ${p1.max[0]}, con el ${pct(p1.max[1])}.`;
    if (imp) return base + (H.imp_pasa.length ? `${H.imp_1[1]} le vendió a la Argentina más que ${H.imp_1[0]} en ${lista(H.imp_pasa.map(String))}.` : alto);
    return base + alto + ` Desde ${H.sin_pais_desde}, una parte de lo exportado no tiene país informado, por el secreto estadístico: el ${pct(H.sin_pais)} ` +
      `en ${H.anio}, frente al ${pct(H.sin_pais_antes)} en ${H.sin_pais_desde - 1}.`;
  },
  // la cifra destacada ya dice el total de los chicos de 6 a 12 años: el texto lo separa y compara las edades
  crianza: v => {
    // frente al salario (3 de noviembre de 2026): la canasta es una sola para el país, lo que cambia entre provincias es el salario
    const S = ECR.salario;
    if (v === "salario") return `En ${S.mes}, criar a un chico de 6 a 12 años costaba ${n0(S.canasta)} pesos por mes: el ${pct(S.pais)} del salario bruto promedio ` +
      `de un empleo privado registrado del país, ${n0(S.salario)} pesos. Solo los bienes y servicios, sin el tiempo de cuidado, eran el ${pct(S.bys_pais)}. ` +
      `Por provincia va del ${pct(S.min_v)} en ${S.min} al ${pct(S.max_v)} en ${S.max}` +
      (S.n_mitad ? `, y en ${S.n_mitad === 1 ? "una jurisdicción" : S.n_mitad + " jurisdicciones"} pasa de la mitad del salario. ` : ". ") +
      "La canasta es la misma en todo el país: lo que cambia entre provincias es el salario.";
    const caro = ECR.edades.reduce((m, e) => e.tot > m.tot ? e : m), barato = ECR.edades.reduce((m, e) => e.tot < m.tot ? e : m);
    const base = `De los ${n0(ECR6.tot)} pesos que costaba en ${ECR.mes} criar a un chico de 6 a 12 años, ${n0(ECR6.bys)} eran bienes y servicios y ` +
      `${n0(ECR6.cuid)}, el tiempo de cuidado. `;
    if (v === "mes") return base + `Descontada la inflación, entre ${ECR.real_ini} y ${ECR.real_ult} la canasta ` +
      listaY(ECR.edades.map(e => `de ${e.lab.toLowerCase().replace(/^de /, "")} ${cambioPct(e.real)}`)) + ".";
    const parte = e => pct(e.cuid / e.tot * 100), E0 = ECR.edades[0];
    const edad = e => e.lab.toLowerCase().replace(/^de /, "");
    return base + (caro === ECR6 ? "Es la edad que más cuesta. La que menos, la de " : `La edad que más cuesta es la de ${edad(caro)}, ${n0(caro.tot)} pesos, y la que menos, la de `) +
      `${edad(barato)}, con ${n0(barato.tot)} pesos. El cuidado es ${parte(E0)} del total en los menores de 1 año y ` +
      `${parte(ECR6)} en los de 6 a 12.`;
  },
  // la cifra destacada ya dice el cambio del salario privado descontada la inflación: el texto empieza por el público
  "salario-real": () => `En el sector público, el salario registrado ${cambioPct(ESR.real_pub)} en los doce meses hasta ${ESR.mes}, descontada la inflación. Sin descontarla, ` +
    `según el índice de salarios del INDEC, el privado ${cambioPct(ESR.nom_priv)} y el público ${pct(ESR.nom_pub)}, y los precios subieron ${pct(ESR.ipc)}. ` +
    `Descontada la inflación, frente a ${ESR.base} el privado ` +
    `está ${pct(Math.abs(ESR.vs_base_priv))} ${ESR.vs_base_priv < 0 ? "más bajo" : "más alto"} y el público, ${pct(Math.abs(ESR.vs_base_pub))} ` +
    `${ESR.vs_base_pub < 0 ? "más bajo" : "más alto"}. El salario privado registrado más alto de la serie fue el de ${ESR.max_priv_mes} ` +
    `y el más bajo, el de ${ESR.min_priv_mes}.`,
  // sin cifra destacada: muestra cómo se reparte el total con cada país. filas: los dos países elegidos y todo el mundo
  "socios-que": (v, [A, B, M]) => {
    const vende = v === "vende", p = vende ? "e_" : "i_", K = vende ? SQ_RUB : SQ_USO, tot = d => vende ? d.exportaciones : d.importaciones, kilo = d => vende ? d.kilo_expo : d.kilo_impo;
    const mayor = d => K.reduce((m, k) => (d[p + k.k] || 0) > (d[p + m.k] || 0) ? k : m), verbo = vende ? "le vendió" : "le compró";
    const parte = d => `De lo que ${verbo} a ${d.pais}, el ${pct(d[p + mayor(d).k])} fueron ${mayor(d).lab.toLowerCase()}. `;
    const kg = d => kilo(d) == null ? "sin dato" : `${n2(kilo(d))} dólares`;
    return `En ${SQ.anio}, la Argentina ${verbo} ${n0(tot(A))} millones de dólares a ${A.pais}` + (A.codigo !== B.codigo ? ` y ${n0(tot(B))} millones a ${B.pais}. ` : ". ") +
      parte(A) + (A.codigo !== B.codigo ? parte(B) : "") +
      `Cada kilo ${vende ? "vendido" : "comprado"} valió ${kg(A)} con ${A.pais}` + (A.codigo !== B.codigo ? `, ${kg(B)} con ${B.pais}` : "") + ` y ${kg(M)} con todo el mundo.` +
      (vende ? ` Hay ${n0(SQ.sin_e)} millones de dólares, el ${pct(SQ.sin_e_pct)} de lo exportado, sin país ni rubro informado por el secreto estadístico: con ellos, estas proporciones podrían ser otras.` : "");
  },
  // la cifra destacada dice cuánto vale el kilo exportado: el texto compara con el importado y explica por qué no es un precio
  "valor-kilo": v => {
    if (v === "anual") return `Un kilo importado valió ${n2(VK.impo)} dólares en ${VK.anio}, ${n1(VK.veces)} veces lo que un kilo exportado. Eso no quiere decir que el mismo producto se venda barato y se compre caro: ` +
      `el ${pct(VK.pct_kg)} de los kilos exportados son productos primarios y manufacturas agropecuarias, que pesan mucho y valen poco por kilo. La vista por rubro compara cada tipo de bien.`;
    const u = T.comercio_valor_kilo.at(-1), punta = (K, p) => { const f = K.map(k => ({lab: k.lab.toLowerCase(), v: u[p + k.k]})).filter(d => d.v != null).sort((a, b) => b.v - a.v); return [f[0], f.at(-1)]; };
    const [ea, eb] = punta(SQ_RUB, "expo_"), [ia, ib] = punta(SQ_USO, "impo_");
    return `En ${VK.anio}, entre las exportaciones, el kilo que más valió fue el de ${ea.lab} (${n2(ea.v)} dólares) y el que menos, el de ${eb.lab} (${n2(eb.v)}). ` +
      `Entre las importaciones, el de ${ia.lab} (${n2(ia.v)}) y el de ${ib.lab} (${n2(ib.v)}). Cada grupo reúne productos muy distintos: no es el precio de un producto.`;
  },
  // sin cifra destacada: muestra la relación entre dos medidas. Con pocos años no hay correlación, se cuentan los años en direcciones opuestas
  "precio-consumo": v => {
    const P = PCO[v], [art, cons] = PCO_N[v];
    return `Entre ${P.ini} y ${P.fin}, descontada la inflación, el precio ${art} ${cambioPct(P.var_precio)} y ${cons} ${cambioPct(P.var_consumo)}. ` +
      `En ${P.n_opuestos} de los ${P.n_anios} cambios de un año al otro, el precio y el consumo fueron en direcciones opuestas. ` +
      "Son pocos años y el consumo depende también de los ingresos, de los gustos y de lo que cuestan otros productos: esto no alcanza para decir que el precio lo explica.";
  },
  // la cifra destacada dice cuánto subieron los mayoristas en doce meses: el texto compara y mira quién va antes
  mayoristas: v => (v === "nivel" ? `Desde ${EMY.desde}, los precios mayoristas se multiplicaron por ${n1(EMY.veces_ipim)}, los precios al consumidor por ${n1(EMY.veces_ipc)} ` +
      `y el dólar mayorista por ${n1(EMY.veces_dolar)}. ` : `En los mismos doce meses, los precios al consumidor subieron ${pct(EMY.ia_ipc)} y el dólar mayorista, ${pct(EMY.ia_dolar)}. ` +
      `Dentro de los mayoristas, los productos nacionales subieron ${pct(EMY.ia_nac)} y los importados, ${pct(EMY.ia_imp)}. `) +
    `El aumento de los mayoristas de un mes va con el de los precios al consumidor de ${EMY.lag} meses después (correlación de ${n2(EMY.r_may_antes)}, ${fuerza(EMY.r_may_antes)}). ` +
    `Al revés, el aumento de los precios al consumidor va menos con el de los mayoristas de ${EMY.lag} meses después (${n2(EMY.r_ipc_antes)}, ${fuerza(EMY.r_ipc_antes)}). ` +
    "Que vayan juntos no prueba que uno cause el otro: los dos pueden responder a la misma inflación general.",
  // la actividad y el empleo de cada sector: el último año o diez años. No hay cifra destacada (muestra la relación entre dos medidas)
  "sectores-empleo": v => {
    const P = ESE[v], per = v === "uno" ? `Entre ${ESE.desde} y ${ESE.hasta}, frente a los doce meses anteriores` :
      `Entre ${ESE.desde} y ${ESE.hasta}, frente a los mismos meses de diez años antes (${ESE.hace10_desde} a ${ESE.hace10_hasta})`;
    return `El círculo claro es la actividad de cada sector y el lleno, sus asalariados registrados del sector privado. ${per}, la actividad de toda la economía ` +
      `${cambioPct(P.act_pais)} y el empleo registrado privado ${cambioPct(P.emp_pais)}. ` +
      (P.sin_empleo.length > 3 ? `En ${P.sin_empleo.length} de los ${ESE.n} sectores la actividad creció y el empleo registrado bajó. La distancia más grande está en ${lista(P.sin_empleo.slice(0, 3))}. `
        : P.sin_empleo.length ? `La actividad creció y el empleo registrado bajó en ${lista(P.sin_empleo)}. ` : "En ningún sector creció la actividad mientras bajaba el empleo registrado. ") +
      (P.sin_actividad.length ? `Al revés, el empleo creció y la actividad bajó en ${lista(P.sin_actividad)}. ` : "") +
      "Que vayan en distinta dirección no dice por qué: puede ser un cambio de productividad, de empleo no registrado o de lo que produce cada sector.";
  },
  emae: v => {
    if (v === "sector") return `En los doce meses hasta ${EMA.mes}, frente a los doce anteriores, crecieron ${EMA.sec_suben} de los 15 sectores de la economía, ` +
      `según el INDEC. Los que más crecieron fueron ${EMA.sec_max[0]}, ${pct(EMA.sec_max[1])}, ${yE(EMA.sec_max2[0])}, ${pct(EMA.sec_max2[1])}. ` +
      (EMA.sec_min[1] < 0 ? `El que más cayó fue ${EMA.sec_min[0]}, ${pct(-EMA.sec_min[1])}.` : `El que menos creció fue ${EMA.sec_min[0]}, ${pct(EMA.sec_min[1])}.`) +
      ` Toda la economía, ${pct(EMA.doce)}.`;
    // la cifra destacada ya dice la variación frente al mismo mes del año anterior: el texto empieza por la del mes anterior
    return `Frente al mes anterior y sin el efecto de la época del año, la actividad ${cambioPct(EMA.mensual_desest)}, ` +
      `según el Estimador Mensual de Actividad Económica del INDEC. En lo que va del año ${cambioPct(EMA.en_el_anio.var)} ` +
      `frente a los mismos meses del año anterior, y en los últimos doce meses, ${cambioPct(EMA.doce)}. En ${EMA.anio_ult}, ${cambioPct(EMA.anual)}.`;
  },
  // precios de los combustibles en el surtidor (etapa 21): la mediana de las estaciones, por provincia o mes a mes en pesos del último mes,
  // y desde la etapa 22 año por año desde el primer año completo de la Resolución 1104/2004, en pesos del último año con deflactor
  combustibles: (p, v) => {
    const nom = p === "gasoil" ? "el gasoil" : "la nafta súper", nomDe = p === "gasoil" ? "del gasoil" : "de la nafta súper", alto = CB[p + "_alto"], bajo = CB[p + "_bajo"];
    if (v === "anio") {
      // el último año contra el más caro y el más barato, sin nombrar dos veces el mismo año
      const a = CB.anual_ult, ini = CB.anual_ini, maxA = CB[p + "_anual_max_anio"], minA = CB[p + "_anual_min_anio"], ps = x => `${n0(x)} pesos`;
      const ext = [maxA !== a ? `el año más caro fue ${maxA}, con ${ps(CB[p + "_anual_max"])} por litro` : "",
        minA !== a ? `el más barato fue ${minA}, con ${ps(CB[p + "_anual_min"])}` : ""].filter(Boolean);
      return `En ${a}, el litro ${nomDe} costó en promedio ${ps(CB[p + "_anual"])} en el surtidor (el promedio de la mediana de cada mes)` +
        (a === maxA ? `, el precio más alto desde ${ini}, descontada la inflación` : a === minA ? `, el precio más bajo desde ${ini}, descontada la inflación` : "") + "." +
        (ext.length ? ` En pesos de ${a}, ${ext.join(", y ")}.` : "") +
        (ini !== maxA && ini !== minA ? ` En ${ini}, el primer año completo de la serie, costaba ${ps(CB[p + "_anual_real_ini"])}.` : "");
    }
    // el máximo en pesos del último mes se nombra una sola vez: puede ser el primer mes, el último u otro
    const mx = CB[p + "_max_real_mes"];
    // la cifra destacada ya dice el precio de la nafta en el último mes: la vista mes a mes empieza por cuánto cambió desde el primer mes
    if (v === "mes") return `En pesos de ${CB.mes}, el precio mediano ${nomDe} en el surtidor ${cambioPct((CB[p] / CB[p + "_ini_real"] - 1) * 100)} desde ${CB.ini}, ` +
      `cuando costaba ${n0(CB[p + "_ini_real"])} pesos por litro${mx === CB.ini ? ", el precio más alto de la serie" : ""}.` +
      (mx === CB.mes ? ` El precio de ${CB.mes} es el más alto de la serie.` : mx !== CB.ini ? ` El más alto fue el de ${mx}, con ${n0(CB[p + "_max_real"])} pesos.` : "");
    // y la vista por provincia, por la variación en un año (la mediana del país se dice solo para el gasoil, que no tiene cifra destacada)
    return `En ${CB.mes}, el precio mediano ${nomDe} en el surtidor fue ${pct(Math.abs(CB[p + "_var"]))} ${CB[p + "_var"] >= 0 ? "más alto" : "más bajo"} que en ${CB.mes_antes}: ` +
      `descontada la inflación, ${CB[p + "_var_real"] >= 0 ? "subió" : "bajó"} ${pct(Math.abs(CB[p + "_var_real"]))}. ` +
      (p === "gasoil" ? `La mitad de las estaciones de servicio del país vendía ${nom} a más de ${n0(CB[p])} pesos por litro y la otra mitad, a menos. ` : "") +
      `La mediana más alta fue la de ${alto[0]} (${n0(alto[1])} pesos por litro) y la más baja, la de ${bajo[0]} (${n0(bajo[1])}). ` +
      `Las estaciones declaran con demora: ${CB.mes} es el último mes en el que declararon casi todas.`;
  },
  // subsidios económicos a la energía (etapa 21): la serie oficial de la Secretaría de Hacienda
  subsidios: v => {
    const pbi = pct2, y = e.sub_ytd;
    const ytd = y ? ` Entre enero y ${MESES[y.mes - 1]} de ${y.anio}, descontada la inflación, sumaron un ${pct(Math.abs(y.var))} ${y.var < 0 ? "menos" : "más"} que en los mismos meses de ${y.anio - 1}.` : "";
    // el año del dato contra el máximo y el mínimo de la serie, sin repetir un año que ya se nombró
    const extremos = (a, maxA, maxV, minA, minV, f) => maxA !== a ? ` El más alto fue el de ${maxA}${maxA === e.sub_ini ? ", el primer año con dato" : ""}, con ${f(maxV)}` +
      (minA !== a ? `, y el más bajo, el de ${minA}, con ${f(minV)}.` : ".") : minA !== a ? ` El más bajo fue el de ${minA}, con ${f(minV)}.` : "";
    const ext = (a, maxA, maxV, minA, minV, f) => (a === minA ? `, el valor más bajo de la serie, que empieza en ${e.sub_ini}` : a === maxA ? `, el valor más alto de la serie, que empieza en ${e.sub_ini}` : "") + "." +
      extremos(a, maxA, maxV, minA, minV, f);
    // la cifra destacada ya dice la parte del PBI del último año: la vista del PBI empieza por lo que va del año y dice el lugar de ese año en la serie sin repetir la cifra
    const a = e.sub_pbi_anio, lugar = a === e.sub_pbi_min_anio ? "el más bajo" : a === e.sub_pbi_max_anio ? "el más alto" : "";
    return v === "pesos"
      ? `En pesos de ${e.sub_ult}, los subsidios económicos a la energía que registra la Secretaría de Hacienda sumaron ${n0(e.sub_ult_real)} miles de millones en ${e.sub_ult}` +
        ext(e.sub_ult, e.sub_real_max_anio, e.sub_real_max, e.sub_real_min_anio, e.sub_real_min, x => n0(x) + " miles de millones") + ytd
      : (y ? `Entre enero y ${MESES[y.mes - 1]} de ${y.anio}, los subsidios económicos a la energía que registra la Secretaría de Hacienda sumaron un ` +
          `${pct(Math.abs(y.var))} ${y.var < 0 ? "menos" : "más"} que en los mismos meses de ${y.anio - 1}, descontada la inflación. `
          : "Los subsidios económicos a la energía son los que registra la Secretaría de Hacienda. ") +
        `Como parte del producto interno bruto, ` + (lugar ? `el valor de ${a} es ${lugar} de la serie, que empieza en ${e.sub_ini}.` : `la serie empieza en ${e.sub_ini}.`) +
        extremos(a, e.sub_pbi_max_anio, e.sub_pbi_max, e.sub_pbi_min_anio, e.sub_pbi_min, x => "el " + pbi(x));
  },
  "gas-consumo": v => {
    if (v === "mes") return `Entre ${e.gas_est_desde} y ${e.gas_est_hasta}, un usuario residencial consumió en promedio ${n0(e.gas_mes_max_m3)} metros cúbicos de gas en ${e.gas_mes_max} ` +
      `y ${n0(e.gas_mes_min_m3)} en ${e.gas_mes_min}: ${n1(e.gas_mes_max_m3 / e.gas_mes_min_m3)} veces más en el mes de mayor consumo.` +
      (e.gas_ytd ? ` Entre enero y ${MESES[e.gas_ytd.mes - 1]} de ${e.gas_ytd.anio} consumió ${n0(e.gas_ytd.m3)} metros cúbicos, ${pct(Math.abs(e.gas_ytd.var))} ${e.gas_ytd.var < 0 ? "menos" : "más"} que en los mismos meses de ${e.gas_ytd.anio - 1}.` : "");
    // la cifra destacada ya dice el consumo del último año: la serie empieza por cuánto cambió
    if (v === "serie") return `Entre ${e.gas_ini} y ${e.gas_anio}, el consumo promedio de gas de un usuario residencial ${cambioPct((e.gas_pais / e.gas_pais_ini - 1) * 100)}. ` +
      `En ${e.gas_ini} era de ${n0(e.gas_pais_ini)} metros cúbicos por año. ` +
      `El año de mayor consumo fue ${e.gas_max_anio}, con ${n0(e.gas_max)}, y el de menor, ${e.gas_min_anio}, con ${n0(e.gas_min)}. ` +
      `En el mismo período, los usuarios residenciales pasaron de ${n1(e.gas_usuarios_ini / 1e6)} a ${n1(e.gas_usuarios / 1e6)} millones.`;
    const t = e.gas_top;
    // la cifra destacada ya dice el promedio del país y el de la provincia más alta: el texto empieza por la Patagonia
    return `En ${e.gas_anio}, un usuario residencial de ${t[0][0]} consumió en promedio ${n0(t[0][1])} metros cúbicos de gas natural, ${n1(e.gas_veces_top)} veces el promedio del país, ` +
      `y uno de ${e.gas_bajo[0]}, ${n0(e.gas_bajo[1])}, el valor más bajo. Las cinco provincias patagónicas tenían el ${pct(e.gas_pat_usuarios)} de los usuarios residenciales ` +
      `y consumieron el ${pct(e.gas_pat_gas)} del gas residencial.` +
      (e.gas_ytd ? ` Entre enero y ${MESES[e.gas_ytd.mes - 1]} de ${e.gas_ytd.anio}, el consumo por usuario del país ${e.gas_ytd.var < 0 ? "bajó" : "subió"} ${pct(Math.abs(e.gas_ytd.var))} frente a los mismos meses de ${e.gas_ytd.anio - 1}.` : "") +
      (e.gas_chicas.length ? ` ${lista(e.gas_chicas.map(([p]) => p))} ${e.gas_chicas.length > 1 ? "quedan" : "queda"} afuera por tener menos de ${n0(e.gas_min_usuarios)} usuarios residenciales.` : "") +
      (e.gas_sin.length ? ` ${lista(e.gas_sin)} no ${e.gas_sin.length > 1 ? "figuran" : "figura"} en los datos de las distribuidoras.` : "");
  },
  centrales: v => v === "potencia"
    ? `En ${e.pot_anio}, las centrales del país tenían ${n0(e.pot_total)} megavatios de potencia instalada: ${pct(e.pot_pct.termica)} térmica, ${pct(e.pot_pct.hidraulica)} hidroeléctrica, ` +
      `${pct(e.pot_pct.nuclear)} nuclear, ${pct(e.pot_pct.eolica)} eólica y ${pct(e.pot_pct.solar)} solar. La potencia es la capacidad de generación de las centrales, no la electricidad que generan en el año. ` +
      `La eólica y la solar sumaban ${n0(e.pot_renov_ult)} megavatios, contra ${n0(e.pot_renov_ini)} en ${e.pot_ini}.`
    : `El listado de centrales de la Secretaría de Energía, actualizado en ${e.cen_fecha}, tiene ${n0(e.cen_n)} centrales: ${n0(e.cen_tec["Térmica"])} térmicas, ` +
      `${n0(e.cen_tec["Solar"])} solares, ${n0(e.cen_tec["Eólica"])} eólicas, ${n0(e.cen_tec["Hidroeléctrica"])} hidroeléctricas, ${n0(e.cen_tec["Biomasa y biogás"])} de biomasa o biogás ` +
      `y ${n0(e.cen_tec["Nuclear"])} nucleares. La provincia con más centrales eólicas es ${e.cen_top_eol[0]} (${n0(e.cen_top_eol[1])}) y la que tiene más solares, ` +
      `${e.cen_top_sol[0]} (${n0(e.cen_top_sol[1])}).`,
  "obra-publica": v => v === "serie"
    ? `En pesos de ${CN.op_ult}, la Nación invirtió ${n0(CN.op_total)} mil millones en obra pública en ${CN.op_ult}: ${n0(CN.op_obras)} mil millones en obras propias y ${n0(CN.op_transf)} mil millones en transferencias de capital a provincias y municipios. ` +
      `El máximo de la serie fue en ${CN.op_max_anio}, con ${n0(CN.op_max)} mil millones, y el mínimo, en ${CN.op_min_anio}, con ${n0(CN.op_min)} mil millones.` +
      (CN.op_min_anio !== CN.op_ult - 1 ? ` En ${CN.op_ult - 1} había sido de ${n0(CN.op_ant)} mil millones.` : "")
    : `En ${CN.op_ult}, la obra pública de la Nación con provincia asignada sumó ${n0(CN.op_hab_pais)} pesos por habitante. ${CN.op_top[0]} recibió la mayor inversión por habitante, ${n0(CN.op_top[1])} pesos${conVeces(CN.op_top[1], CN.op_hab_pais)}, ` +
      `y ${CN.op_bajo[0]} la menor, ${n0(CN.op_bajo[1])}${conVeces(CN.op_bajo[1], CN.op_hab_pais)}. La Dirección Nacional de Vialidad ejecutó el ${pct(CN.op_vialidad_pct)} de las obras propias de la Nación, y el ${pct(CN.op_sin_pct)} de esas obras no tiene una provincia asignada.`,
  insumos: v => v === "var_ytd"
    ? `Entre enero y ${CN.ins_mes}, el consumo aparente subió en ${T.isac_insumos.filter(r => r.var_ytd > 0).length} de los ${CN.ins_n} insumos que sigue el ISAC frente a los mismos meses del año anterior. ` +
      `El que más creció fue ${NOMBRE_INS([...T.isac_insumos].sort((a, b) => b.var_ytd - a.var_ytd)[0].territorio)} (${masPct(d3.max(T.isac_insumos, r => r.var_ytd))}) y el que más cayó, ${NOMBRE_INS([...T.isac_insumos].sort((a, b) => a.var_ytd - b.var_ytd)[0].territorio)} (${masPct(d3.min(T.isac_insumos, r => r.var_ytd))}).`
    // la cifra destacada ya dice cuántos insumos subieron en doce meses: el texto empieza por los extremos
    : `En los doce meses hasta ${CN.ins_mes}, frente a los doce anteriores, el insumo que más creció fue ${NOMBRE_INS(CN.ins_top)} (${masPct(CN.ins_top_v)}) y el que más cayó, ${NOMBRE_INS(CN.ins_low)} (${masPct(CN.ins_low_v)}). El consumo aparente de cemento portland ${creceCae(CN.cemento_12m)}.`,
};
enIngles("LEAD", LEAD);
const RO = R.rotacion, trim = t => `${["primer", "segundo", "tercer", "cuarto"][t[1] - 1]} trimestre de ${t[0]}`;
// casos distorsionados por el lugar de registro o por un error de la fuente (datos/manual/distorsiones.json): el motivo va en
// la misma oración que nombra el máximo, o el caso queda fuera del máximo
const DIST = R.distorsiones || {};
const aclara = (clave, terr) => DIST[clave]?.[terr]?.accion === "aclarar" ? ` (${DIST[clave][terr].motivo})` : "";
// en las tarjetas (perfil, "En cifras" y el mapa de la portada) va la versión corta del motivo, si el indicador tiene un caso distorsionado,
// y el año del dato si la provincia todavía no publicó el de la ficha (E12, 27 de octubre de 2026: La Pampa con 2024 en recursos propios)
const notaDist = (c, cod) => { const d = c.dist && DIST[c.dist]?.[NOMBRES[cod]], a = c.otroAnio?.[NOMBRES[cod]];
  if (IDIOMA === "en") return EN.f.notaDist(d ? c.dist : null, cod, a);
  return [d ? d.corto || d.motivo : "", a ? `Dato de ${a}, el último que publicó.` : ""].filter(Boolean).join(" "); };
const sinContar = (clave, terrs) => terrs.length ? `, sin contar ${terrs.join(" y ")}: ${terrs.map(t => DIST[clave][t].motivo).join(". ")}` : "";
// el historial entre dos clubes de Deportes (14 de diciembre de 2026, quinto PR de Deportes): el texto del par que se ve. Lo usan TX, con el
// par que se abre (Boca Juniors y River Plate, que calcula 02_procesar.py), y la parte de Deportes, con el par que se elige: los mismos
// números (scripts/futbol_historial_sitio.py, duelo) dan el mismo texto
const textoHistorial = s => !s.pj ? `${s.a} ${yE(s.b)} no se enfrentaron en Primera División.` :
  `Desde ${s.desde}, ${s.a} ${yE(s.b)} jugaron ${n0(s.pj)} ${s.pj === 1 ? "partido" : "partidos"} de Primera División: ${s.a} ganó ` +
  `${n0(s.ga)}, ${s.b} ganó ${n0(s.gb)} y empataron ${n0(s.e)}. ` +
  (s.adelante ? `${s.adelante} va adelante en el historial desde ${s.adelante_desde}.` : "El historial está empatado.");
const TX = {
  "olim-medallas": `De las ${n0(dpt.olim_medallas)} medallas olímpicas de la Argentina, ${n0(dpt.olim_oro)} fueron de oro, ${n0(dpt.olim_plata)} de plata ${yE(`${n0(dpt.olim_bronce)} de bronce`)}. ` +
    // Deportes, Juegos Olímpicos (12 de diciembre de 2026). La cifra destacada ya dice el total: el texto lo reparte y nombra las mejores
    // ediciones (pueden empatar: 1928, 1936 y 1948 con siete) y las que no dieron medallas
    `${dpt.olim_max_anios.length > 1 ? `Las ediciones con más medallas fueron las de ${lista(dpt.olim_max_anios.map(String))}, con ${n0(dpt.olim_max)} cada una` : `La edición con más medallas fue la de ${dpt.olim_max_anios[0]}, con ${n0(dpt.olim_max)}`}. ` +
    `Desde ${dpt.olim_ini_oficial}, la delegación volvió sin medallas ${dpt.olim_sin_medalla.length === 1 ? "solo de " + dpt.olim_sin_medalla[0] : "de " + lista(dpt.olim_sin_medalla)}. ` +
    `En ${dpt.olim_ult_sede} ${dpt.olim_ult} ganó ${dpt.olim_ult_medallas === 1 ? "una" : n0(dpt.olim_ult_medallas)}.`,
  "olim-deportes": `${dpt.olim_dep_1} es el deporte que más medallas olímpicas le dio a la Argentina: ${n0(dpt.olim_dep_1_n)}, ${n0(dpt.olim_dep_1_oro)} de oro. ` +
    `Hubo medallas en ${n0(dpt.olim_deportes)} deportes. El último oro fue ${dpt.olim_oro_ult.length > 1 ? "para " + lista(dpt.olim_oro_ult.map((g, i) => `${g}, en ${inicialMin(dpt.olim_oro_ult_dep[i])}`)) : `el de ${dpt.olim_oro_ult[0]}, en ${inicialMin(dpt.olim_oro_ult_dep[0])}`}, en ${dpt.olim_oro_ult_anio}.`,
  "olim-atletas": `En ${dpt.olim_ult_sede} ${dpt.olim_ult} compitieron ${n0(dpt.olim_ult_atletas)} atletas argentinos, de los que ${n0(dpt.olim_ult_mujeres)} eran mujeres (el ${pct(dpt.olim_pct_mujeres_ult)}). ` +
    `Nunca compitieron tantos como en ${dpt.olim_atl_max_sede} ${dpt.olim_atl_max_anio}: ${n0(dpt.olim_atl_max)}. ` +
    `En los Juegos de invierno compitió en ${n0(dpt.olim_inv_ediciones)} ediciones, la última en ${dpt.olim_inv_ult_sede} ${dpt.olim_inv_ult}, y nunca ganó una medalla.`,
  // los deportistas con más medallas (13 de diciembre de 2026): pueden empatar (Carlos Espínola y Luciana Aymar, con cuatro), y el que más oros
  // ganó se nombra solo si tiene más de uno
  "olim-medallistas": `${lista(dpt.olim_mt_max_quienes.map((q, i) => `${q} (${inicialMin(dpt.olim_mt_max_deportes[i])})`))} ` +
    `${dpt.olim_mt_max_quienes.length > 1 ? `son quienes más medallas olímpicas ganaron para la Argentina: ${n0(dpt.olim_mt_max)} cada uno` : `es quien más medallas olímpicas ganó para la Argentina: ${n0(dpt.olim_mt_max)}`}. ` +
    `Hay ${n0(dpt.olim_mt_3)} deportistas con tres medallas o más: ${n0(dpt.olim_mt_3_dep_n)} son de ${inicialMin(dpt.olim_mt_3_dep)}.` +
    (dpt.olim_mt_oro_max > 1 ? ` ${lista(dpt.olim_mt_oro_quienes.map((q, i) => `${q} (${inicialMin(dpt.olim_mt_oro_deportes[i])}, ` +
      `${lista(dpt.olim_mt_oro_detalle[i].split(" · ").filter(x => x.endsWith("oro")).map(x => x.slice(0, 4)))})`))} ` +
      `${dpt.olim_mt_oro_quienes.length > 1 ? "son los únicos" : "es el único"} con ${n0(dpt.olim_mt_oro_max)} medallas de oro.` : ""),
  // las candidatas a mejor deportista argentina (20 de diciembre de 2026): los oros con una mujer pueden ser de años distintos
  "dep-candidatas": `${dpt.dpc_fih_quien} fue elegida ${n0(dpt.dpc_fih_max)} veces la mejor jugadora del mundo de la FIH, más que cualquier otra persona en el hockey. ` +
    `${lista(dpt.dpc_oros.map((q, i) => `${q} (${inicialMin(dpt.dpc_oros_dep[i])})`))} ${dpt.dpc_oros.length > 1 ? "ganaron" : "ganó"}` +
    `${new Set(dpt.dpc_oros_anios).size === 1 ? ` en ${dpt.dpc_oros_anios[0]}` : ""} ${dpt.dpc_oros.length > 1 ? "los únicos oros olímpicos" : "el único oro olímpico"} con una mujer argentina. ` +
    `De las ${n0(dpt.olim_medallas)} medallas olímpicas de verano de la Argentina, ${n0(dpt.dpc_med_mujeres)} son de pruebas de mujeres o mixtas, ` +
    `y antes de 2000 hubo ${n0(dpt.dpc_med_siglo20)}${dpt.dpc_med_siglo20_plata ? ", todas de plata" : ""}.`,
  // la Selección en los Mundiales (13 de diciembre de 2026, segundo PR de Deportes)
  "mund-instancia": `La Argentina jugó ${n0(dpt.fut_jugados)} de los ${n0(dpt.fut_mundiales)} Mundiales y fue campeona en ${lista(dpt.fut_titulos.map(String))}. ` +
    `Perdió la final en ${lista(dpt.fut_finales_perdidas.map(String))}` +
    `${dpt.fut_semis_perdidas === 0 ? ", y nunca quedó afuera en una semifinal" : ""}. ` +
    `No participó en ${lista(dpt.fut_no_participo.map(String))}${dpt.fut_no_clasifico.length ? ` y no clasificó en ${lista(dpt.fut_no_clasifico.map(String))}` : ""}.`,
  "mund-partidos": `En sus ${n0(dpt.fut_jugados)} Mundiales, la Argentina jugó ${n0(dpt.fut_pj)} partidos: ganó ${n0(dpt.fut_g)}, empató ${n0(dpt.fut_e)} ${yE(`perdió ${n0(dpt.fut_p)}`)}. ` +
    `Hizo ${n0(dpt.fut_gf)} goles y recibió ${n0(dpt.fut_gc)}. Definió ${n0(dpt.fut_pen_g + dpt.fut_pen_p)} partidos por penales y ganó ${n0(dpt.fut_pen_g)}. ` +
    `En ${dpt.fut_mund_ult} ganó ${n0(dpt.fut_ult_g)} de sus ${n0(dpt.fut_ult_pj)} partidos.`,
  "mund-goleadores": `${dpt.fut_gol_1} es el argentino con más goles en los Mundiales: ${n0(dpt.fut_gol_1_n)}, con goles en ${n0(dpt.fut_gol_1_mund)} ediciones ` +
    `y ${n0(dpt.fut_gol_1_ult_n)} en la de ${dpt.fut_gol_1_ult}. Le sigue ${dpt.fut_gol_2}, con ${n0(dpt.fut_gol_2_n)}. ` +
    `En total, ${n0(dpt.fut_goleadores)} jugadores hicieron goles para la Argentina en un Mundial. ` +
    // las asistencias (18 de diciembre de 2026): solo desde 1966, y el texto lo dice siempre
    `En asistencias, que se registran desde ${dpt.fut_asi_ini}, ${dpt.fut_asi_1 === dpt.fut_gol_1 ? "también es el primero" : `el primero es ${dpt.fut_asi_1}`}, ` +
    `con ${n0(dpt.fut_asi_1_n)}, y le sigue ${dpt.fut_asi_2}, con ${n0(dpt.fut_asi_2_n)}.`,
  "sel-rivales": `Desde ${dpt.fut_sel_ini}, la Selección mayor jugó ${n0(dpt.fut_sel_pj)} partidos contra ${n0(dpt.fut_rivales)} selecciones: ganó ${n0(dpt.fut_sel_g)}, ` +
    `empató ${n0(dpt.fut_sel_e)} ${yE(`perdió ${n0(dpt.fut_sel_p)}`)}. ${dpt.fut_riv_1} es el rival que más enfrentó: ${n0(dpt.fut_riv_1_pj)} partidos, con ` +
    `${n0(dpt.fut_riv_1_g)} victorias argentinas, ${n0(dpt.fut_riv_1_e)} empates ${yE(`${n0(dpt.fut_riv_1_p)} derrotas`)}. ` +
    `Con Brasil jugó ${n0(dpt.fut_bra_pj)}: ganó ${n0(dpt.fut_bra_g)}, empató ${n0(dpt.fut_bra_e)} ${yE(`perdió ${n0(dpt.fut_bra_p)}`)}.`,
  // los títulos de Primera de cada club, con el criterio de la AFA (13 de diciembre de 2026, tercer PR de Deportes). El último título puede ser
  // el de la tabla anual, que se nombra distinto
  "tit-clubes": `${dpt.tit_1} es el club con más títulos de Primera División: ${n0(dpt.tit_1_n)}, ${n0(dpt.tit_1_pro)} de ellos en el profesionalismo. ` +
    `Le siguen ${dpt.tit_2}, con ${n0(dpt.tit_2_n)}, ${yE(`${dpt.tit_3}, con ${n0(dpt.tit_3_n)}`)}. De ${dpt.tit_ini} a ${dpt.tit_ult} fueron campeones ` +
    `${n0(dpt.tit_clubes)} clubes, ${n0(dpt.tit_clubes_pro)} de ellos en el profesionalismo. ${dpt.tit_ama}, con ${n0(dpt.tit_ama_n)} títulos de ` +
    `${dpt.tit_ama_ini} a ${dpt.tit_ama_fin}, es el que más ganó en la era amateur. El último título, el ` +
    `${dpt.tit_ult_torneo.startsWith("Campeón de Liga") ? "de la tabla anual" : dpt.tit_ult_torneo} de ${dpt.tit_ult}, fue para ${dpt.tit_ult_campeon}.`,
  "tit-historia": `${dpt.tit_ant} estuvo solo en el primer puesto de ${dpt.tit_ant_desde} a ${dpt.tit_ant_hasta}. Después pasaron por ese puesto, solos ` +
    `o empatados, ${lista(dpt.tit_entre)}. Desde ${dpt.tit_lider_desde}, ${dpt.tit_lider} es el club con más títulos: en ${dpt.tit_ult} suma ` +
    `${n0(dpt.tit_1_n)}, ${n0(dpt.tit_1_n - dpt.tit_2_n)} más que ${dpt.tit_2}.`,
  "tit-decadas": `De los ${n0(dpt.tit_total)} títulos de Primera División, de ${dpt.tit_ini} a ${dpt.tit_ult}, ${n0(dpt.tit_cinco_n)} fueron de los ` +
    `cinco clubes con más títulos (el ${pct(dpt.tit_cinco_pct)}), y en el profesionalismo, desde ${dpt.tit_pro_ini}, ${n0(dpt.tit_cinco_pro)} de ` +
    `${n0(dpt.tit_pro)} (el ${pct(dpt.tit_cinco_pct_pro)}).` +
    (dpt.tit_dec_todos.length ? ` En ${dpt.tit_dec_todos.length > 1 ? "las décadas de " + lista(dpt.tit_dec_todos.map(String)) : "la década de " + dpt.tit_dec_todos[0]} ` +
      `ganaron todos los títulos.` : "") +
    ` Desde ${dpt.tit_rec_desde} ganaron ${n0(dpt.tit_rec_cinco)} de los ${n0(dpt.tit_rec_n)}, y hubo ${n0(dpt.tit_rec_clubes)} campeones distintos.`,
  // el historial entre clubes (14 de diciembre de 2026): el par que se abre. La parte de Deportes lo reescribe con el que se elige
  "hc-duelo": textoHistorial(dpt.hc_def),
  // los clásicos, del más parejo (la menor diferencia entre los partidos que ganó cada uno, como parte de los jugados) al menos parejo
  "hc-series": (() => {
    const c = dpt.hc_cl, p = c[0], u = c[c.length - 1], s = dpt.hc_s1;
    const orden = x => x.ga >= x.gb ? [x.a, x.ga, x.b, x.gb] : [x.b, x.gb, x.a, x.ga];
    const [p1, pg1, p2, pg2] = orden(p), [u1, ug1, u2, ug2] = orden(u);
    return `De los ${n0(c.length)} clásicos, el más parejo es el de ${p.a} ${yE(p.b)}: en ${n0(p.pj)} partidos de Primera División, ${p1} ` +
      `ganó ${n0(pg1)}, ${p2} ganó ${n0(pg2)} y empataron ${n0(p.e)}. El menos parejo es el de ${u.a} ${yE(u.b)}: de ${n0(u.pj)} partidos, ` +
      `${u1} ganó ${n0(ug1)} y ${u2}, ${n0(ug2)}. ` + (s.a === p.a && s.b === p.b
        ? `${p.a} ${yE(p.b)} son también los dos clubes que más veces se enfrentaron en Primera.`
        : `Los dos clubes que más veces se enfrentaron en Primera son ${s.a} ${yE(s.b)}: ${n0(s.pj)} partidos.`);
  })(),
  // ---- construcción y vivienda (etapa 18)
  // la cifra destacada ya dice la variación frente al mismo mes del año anterior: el texto empieza por lo que va del año
  isac: `Entre enero y ${MESES[CN.isac_ytd.mes - 1]} de ${CN.isac_ytd.anio}, la actividad de la construcción medida por el ISAC ${creceCae(CN.isac_ytd.var)} contra los mismos meses de ${CN.isac_ytd.anio - 1}. ` +
    `Sin el efecto de la estacionalidad, ${creceCae(CN.isac_mes_desest)} frente al mes anterior y ${creceCae(CN.isac_3m)} entre ${CN.isac_3m_desde} y ${CN.isac_mes} contra los tres meses anteriores. ` +
    `El índice sin estacionalidad está ${pct(Math.abs(CN.isac_dif_max))} ${CN.isac_dif_max < 0 ? "por debajo" : "por encima"} del máximo de la serie, de ${CN.isac_max_mes}.`,
  // la cifra destacada ya dice la superficie del último mes y su variación: el texto empieza por lo que va del año
  permisos: `Entre enero y ${MESES[CN.per_ytd.mes - 1]} de ${CN.per_ytd.anio}, la superficie autorizada ${creceCae(CN.per_ytd.var)} contra los mismos meses de ${CN.per_ytd.anio - 1}, ` +
    `y en los últimos doce meses, con ${n1(CN.per_12m)} millones de metros cuadrados, ${creceCae(CN.per_12m_var)} contra los doce anteriores.`,
  // la cifra destacada ya dice lo prestado en el último mes: el texto empieza por cómo se compara con un año antes
  hipotecas: (CN.hip_var != null ? `Descontada la inflación, los créditos hipotecarios UVA de ${CN.hip_mes} fueron ${pct(Math.abs(CN.hip_var))} ` +
    `${CN.hip_var < 0 ? "menos" : "más"} que los del mismo mes del año anterior. ` : "") +
    `La tasa promedio fue de ${pct(CN.hip_tasa)} anual más la actualización de la UVA. El mes con más créditos fue ${CN.hip_max_mes}, con ${n0(CN.hip_max)} mil millones en pesos de ${CN.hip_mes}. ` +
    `En todo ${CN.hip_anio} sumaron ${n0(CN.hip_anual)} mil millones` + (CN.hip_anual_max_anio !== CN.hip_anio ? `, contra ${n0(CN.hip_anual_max)} mil millones en ${CN.hip_anual_max_anio}, el año con más créditos,` : `, el año con más créditos,`) +
    ` y ${n0(CN.hip_anual_min)} mil millones en ${CN.hip_anual_min_anio}, el año con menos.`,
  "temp-tabla": (() => {
    // la temporada de la Liga Profesional (13 de diciembre de 2026). Con varios en el primer puesto (mismos puntos, diferencia de gol y goles
    // a favor) pueden haber jugado distinta cantidad de partidos: se dice solo sus puntos. Con la fase regular terminada, en pasado. Con
    // más de tres en un puesto, como al comienzo de un torneo, la cantidad y no los nombres
    const L1 = dpt.lpf_lider, varios = L1.length > 1, muchos = L1.length > 3, dif = dpt.lpf_lider_pts - dpt.lpf_seg_pts, c = dpt.lpf_campeones;
    const seg = dpt.lpf_seg.length > 3 ? `los ${n0(dpt.lpf_seg.length)} equipos que ${varios ? "los" : "lo"} siguen` : lista(dpt.lpf_seg);
    const regular = dpt.lpf_regular_jugados < dpt.lpf_regular_total
      ? ` Se jugaron ${n0(dpt.lpf_regular_jugados)} de los ${n0(dpt.lpf_regular_total)} partidos de la fase regular.` : "";
    const campeones = c.Apertura ? ` El Torneo Apertura lo ganó ${c.Apertura}` + (c.Clausura ? ` y el Clausura, ${c.Clausura}.` : ".") : "";
    return (muchos ? `${n0(L1.length)} equipos comparten el primer puesto` : `${lista(L1)} ${varios ? "son los equipos" : "es el equipo"} con más puntos`) +
      ` en la fase regular de la temporada ${dpt.lpf_anio}: ${n0(dpt.lpf_lider_pts)}${muchos ? " puntos" : ""}` +
      `${varios ? " cada uno" : ` en ${n0(dpt.lpf_lider_pj)} partidos`}, ` +
      (dif > 0 ? `${n0(dif)} más que ${seg}.` : `los mismos que ${seg}, que ` +
        `${dpt.lpf_seg.length > 1 ? "quedan" : "queda"} abajo por diferencia de gol o por goles a favor.`) + regular + campeones;
  })(),
  "temp-puntos": (() => {
    const fin = dpt.lpf_regular_jugados === dpt.lpf_regular_total, varios = dpt.lpf_lider.length > 1;
    const quienes = dpt.lpf_lider.length > 3 ? `Los ${n0(dpt.lpf_lider.length)} equipos que comparten el primer puesto` : lista(dpt.lpf_lider);
    return `${quienes} ${fin ? (varios ? "sumaron" : "sumó") : (varios ? "suman" : "suma")} ${n0(dpt.lpf_lider_pts)} puntos` +
      `${varios ? " cada uno en" : ` en ${n0(dpt.lpf_lider_pj)} partidos de`} la fase regular de la temporada ${dpt.lpf_anio}` +
      (fin ? "." : `, hasta el ${dpt.lpf_hasta}.`) +
      (dpt.lpf_punta_desde && !varios ? ` Desde su partido número ${n0(dpt.lpf_punta_desde)}, ningún otro equipo tuvo más puntos que ` +
        `${dpt.lpf_lider[0]} después de la misma cantidad de partidos.` : "");
  })(),
  // los últimos partidos y el último torneo por zona (14 de diciembre de 2026): un solo partido (como la final) se dice cuál fue
  "temp-partidos": (() => {
    const FASE = {regular: "la fase regular", octavos: "los octavos de final", cuartos: "los cuartos de final", semifinal: "las semifinales", final: "la final"};
    const UNO = {regular: "un partido", octavos: "un partido de los octavos de final", cuartos: "un partido de los cuartos de final",
      semifinal: "una semifinal", final: "la final"};
    const n = dpt.lpf_ud_n, g = dpt.lpf_ud_goles, fases = dpt.lpf_ud_fases, T0 = `Torneo ${dpt.lpf_ut_torneo} ${dpt.lpf_anio}`;
    const per = dpt.lpf_ud_periodo.charAt(0).toUpperCase() + dpt.lpf_ud_periodo.slice(1), goles = g === 0 ? "sin goles" : `con ${n0(g)} ${g === 1 ? "gol" : "goles"}`;
    const total = ` En todo el torneo hubo ${n0(dpt.lpf_ut_goles)} goles en ${n0(dpt.lpf_ut_n)} partidos, ${sin0(n1(dpt.lpf_ut_goles_pp))} por partido.`;
    const pen = dpt.lpf_ud_penales;
    if (n === 1) return `${per} se jugó ${UNO[fases[0]]} del ${T0}, que terminó ${goles}${pen ? " y se definió por penales" : ""}.` + total;
    return `${per} se jugaron ${n0(n)} partidos del ${T0}${fases.length > 1 || fases[0] !== "regular" ? `, de ${lista(fases.map(f => FASE[f]))}` : ""}, ` +
      `${goles} (${sin0(n1(dpt.lpf_ud_goles_pp))} por partido).` +
      (pen ? ` ${pen === 1 ? "Uno se definió" : `${n0(pen)} se definieron`} por penales.` : "") + total;
  })(),
  "temp-zonas": (() => {
    // en la fase regular, en las eliminatorias o terminado. Con empates arriba de una zona, los que empatan, y con más de tres, la cantidad
    const est = dpt.lpf_ut_estado, T0 = `Torneo ${dpt.lpf_ut_torneo} ${dpt.lpf_anio}`, f = dpt.lpf_ut_fin;
    const ORD = ["primero", "segundo", "tercero", "cuarto", "quinto", "sexto", "séptimo", "octavo"];
    const zona = z => {
      const l = dpt.lpf_ut_lideres[z], p = dpt.lpf_ut_lideres_pts[z], pts = `${n0(p)} ${p === 1 ? "punto" : "puntos"}`;
      const quienes = l.length > 3 ? `${n0(l.length)} equipos` : lista(l);
      if (est === "regular") return l.length > 1 ? `En la Zona ${z} comparten el primer puesto ${quienes}, con ${pts}.` : `En la Zona ${z} va primero ${l[0]}, con ${pts}.`;
      return l.length > 1 ? `${quienes} sumaron ${pts} cada uno, la mayor cantidad de la Zona ${z}.` : `${l[0]} fue primero de la Zona ${z}, con ${pts}.`;
    };
    let ini;
    if (est === "terminado") {
      const loc = f.local === f.campeon, rival = loc ? f.visitante : f.local, gC = loc ? f.gl : f.gv, gR = loc ? f.gv : f.gl;
      ini = `${f.campeon} ganó el ${T0}: ` + (f.pl != null
        ? `empató la final ${gC} a ${gR} con ${rival} y la ganó ${loc ? f.pl : f.pv} a ${loc ? f.pv : f.pl} por penales`
        : `le ganó la final ${gC} a ${gR} a ${rival}${f.alargue ? " en el alargue" : ""}`) +
        `, el ${f.dia}. En la fase regular había terminado ${ORD[f.puesto - 1] || `en el puesto ${f.puesto}`} de la Zona ${f.zona}. `;
    } else if (est === "eliminatorias") ini = `El ${T0} está en las eliminatorias, y la fase regular ya terminó. `;
    else ini = `${dpt.lpf_ut_regular_jugados === 1 ? "Se jugó uno" : `Se jugaron ${n0(dpt.lpf_ut_regular_jugados)}`} de los ` +
      `${n0(dpt.lpf_ut_regular_total)} partidos de la fase regular del ${T0}. `;
    return ini + dpt.lpf_ut_zonas.map(zona).join(" ");
  })(),
  "temp-goleadores": `${dpt.lpf_goleador.length > 3 ? `${n0(dpt.lpf_goleador.length)} jugadores`
    : lista(dpt.lpf_goleador.map((j, i) => `${j} (${lista(dpt.lpf_goleador_clubes[i])})`))} ` +
    `${dpt.lpf_goleador.length > 1 ? "son los que más goles hicieron" : "es el que más goles hizo"} en la temporada ${dpt.lpf_anio} de la ` +
    `Liga Profesional, con ${n0(dpt.lpf_goleador_n)}${dpt.lpf_goleador.length > 1 ? " cada uno" : ""}. En los ${n0(dpt.lpf_jugados)} partidos ` +
    `jugados hasta el ${dpt.lpf_hasta} hubo ${n0(dpt.lpf_goles)} goles, ${sin0(n1(dpt.lpf_goles_pp))} por partido.`,
  "obra-publica": LEAD["obra-publica"]("prov"),
  insumos: LEAD.insumos("var_12m"),
  "gas-consumo": LEAD["gas-consumo"]("prov"),
  centrales: LEAD.centrales("mapa"),
  subsidios: LEAD.subsidios("pbi"),
  productividad: LEAD.productividad("pozo"),
  costo: `En los doce meses hasta ${CN.costo_mes}, el costo de construir en el Gran Buenos Aires subió ${pct(CN.icc_12)} y los precios al consumidor, ${pct(CN.ipc_12)}. Los materiales subieron ${pct(CN.mat_12)} y la mano de obra, ${pct(CN.mo_12)}.`,
  vivienda: VIV_IND.pct_alquila.t(),
  // ---- petróleo y gas (etapa 18)
  petroleo: LEAD["petroleo"]("tipo"),
  gas: LEAD["gas"]("tipo"),
  "gas-hogares": LEAD["gas-hogares"](),
  "hidro-provincias": LEAD["hidro-provincias"]("pet_kbd"),
  "areas-hidro": LEAD["areas-hidro"]("pet"),
  "empresas-hidro": LEAD["empresas-hidro"]("pct_pet"),
  "empleo-hidro": LEAD["empleo-hidro"](),
  regalias: LEAD["regalias"]("pct_regalias"),
  reservas: LEAD["reservas"]("pet"),
  "balanza-energetica": LEAD["balanza-energetica"](),
  "mundo-petroleo": LEAD["mundo-petroleo"]("crudo_kbd"),
  // Sector externo (etapa 41). La cifra destacada de cada ficha dice el total o el primero: el texto va a la composición y a los cambios
  "exporta-rubros": `La agroindustria, es decir las manufacturas de origen agropecuario, fue el ${pct(SX.rubros.pct.moa)} de lo exportado en ${SX.rubros.anio}, ` +
    `la industria, el ${pct(SX.rubros.pct.moi)}, los productos primarios, el ${pct(SX.rubros.pct.primarios)}, y la energía, el ${pct(SX.rubros.pct.combustibles)}` +
    (SX.rubros.max_anio !== SX.rubros.anio ? `. El año con más exportaciones de la serie fue ${SX.rubros.max_anio}, con ${n0(SX.rubros.max)} millones de dólares.` : `, en el año con más exportaciones de la serie.`) +
    (SX.rubros.ytd_var != null ? ` Entre enero y ${MESES[SX.rubros.ytd_mes - 1]} de ${SX.rubros.ytd_anio} se exportaron ${n0(SX.rubros.ytd)} millones, un ${pct(Math.abs(SX.rubros.ytd_var))} ${SX.rubros.ytd_var >= 0 ? "más" : "menos"} que en los mismos meses del año anterior.` : ""),
  "complejos": (() => { const C = SX.complejos, el = n => "el " + n.charAt(0).toLowerCase() + n.slice(1);
    return `Los que más exportaron en el ${C.periodo} fueron ${lista(C.top.slice(0, 4).map(x => `${el(x.n)} (${pct(x.pct)})`))}. ` +
      `Entre los sectores y los complejos que vendieron más de 500 millones de dólares, el que más creció frente al mismo período del año anterior fue ${el(C.crece.n)}: ${conSigno(C.crece.var)}.`; })(),
  "exprov": (() => { const P = SX.provincias, NOM = {primarios: "productos primarios", manufacturas_agro: "manufacturas de origen agropecuario",
      manufacturas_industriales: "manufacturas de origen industrial", combustibles_energia: "combustibles y energía"};
    const orden = Object.entries(P.principal).sort((a, b) => b[1] - a[1]);
    return `Si se clasifica a cada jurisdicción por el rubro que más pesó en sus exportaciones de ${P.anio}, hay ${lista(orden.map(([k, n], i) => `${n} ${i === 0 ? (n === 1 ? "provincia " : "provincias ") : ""}de ${NOM[k]}`))}.`; })(),
  // segunda parte (etapa 41): la balanza comercial, las importaciones, el balance de pagos, las reservas y las variables del BCRA
  "balanza": (() => { const B = SX.balanza, d = B.deficit_anios;
    return `En ${B.anio}, la Argentina exportó ${n0(B.expo)} millones de dólares en bienes e importó ${n0(B.impo)} millones: el saldo fue de ${saldoTx(B.saldo)}. ` +
      (d.length ? `Desde ${B.desde}, las importaciones superaron a las exportaciones en ${d.length} ${d.length === 1 ? "año" : "años"}, el último en ${d[d.length - 1]}. ` : "") +
      `El saldo más alto de la serie fue el de ${B.saldo_max_anio}, con ${n0(B.saldo_max)} millones.` +
      (B.ytd_anio > B.anio ? ` Entre enero y ${MESES[B.ytd_mes - 1]} de ${B.ytd_anio}, meses que el gráfico todavía no muestra porque el año está incompleto, las exportaciones ${subioBajo(B.ytd_expo_var, "crecieron", "cayeron")} ` +
        `y las importaciones ${subioBajo(B.ytd_impo_var, "crecieron", "cayeron")} frente a los mismos meses del año anterior.` : ""); })(),
  "importaciones": (() => { const I = SX.importaciones, p = I.pct;
    return `En ${I.anio}, el ${pct(p.intermedios)} de lo importado fueron bienes intermedios, los insumos que se transforman en el país, el ${pct(p.piezas)} piezas y accesorios ` +
      `y el ${pct(p.capital)} bienes de capital, como máquinas y equipos. Los bienes de consumo fueron el ${pct(p.consumo)} y los autos, el ${pct(p.vehiculos)}. ` +
      `Frente al año anterior, las compras de bienes de consumo ${subioBajo(I.consumo_var, "crecieron", "cayeron")} y las de autos ${subioBajo(I.vehiculos_var, "crecieron", "cayeron")}. ` +
      `Las de combustibles tuvieron su máximo en ${I.comb_max_anio}, con ${n0(I.comb_max)} millones de dólares, y en ${I.anio} fueron el ${pct(p.combustibles)} del total.`; })(),
  "origen": (() => { const O = SX.origen, t = O.top, x = t.filter(o => o.var != null);
    const sube = [...x].sort((a, b) => b.var - a.var)[0], baja = [...x].sort((a, b) => a.var - b.var)[0];
    const s = sube && sube.var > 0 ? `${sube.n} (${conSigno(sube.var)})` : "", b = baja && baja.var < 0 ? `${baja.n} (${conSigno(baja.var)})` : "";
    return `Después de ${t[0].n} vinieron ${t[1].n} (${pct(t[1].pct)}) ${yE(t[2].n)} (${pct(t[2].pct)}). ` +
      `En total se importaron ${n0(O.total)} millones de dólares, ${subioBajo(O.var, "un", "un")} ${O.var >= 0 ? "más" : "menos"} que en los mismos meses del año anterior.` +
      (s || b ? ` Entre los cinco primeros orígenes, las compras que más ${s ? "crecieron" : "cayeron"} fueron las de ${s || b}` + (s && b ? ` y las que más cayeron, las de ${b}` : "") + "." : ""); })(),
  socios: LEAD.socios("saldo"),
  "socios-hist": LEAD["socios-hist"]("importa"),
  "cuenta-corriente": (() => { const C = SX.cuenta_corriente, s = C.superavit_anios;
    return `En ${C.anio}, el comercio de bienes dejó un saldo de ${saldoTx(C.bienes)}, los servicios, de ${saldoTx(C.servicios)}, el ingreso primario (intereses, utilidades y dividendos), de ${saldoTx(C.primario)} ` +
      `y las transferencias, de ${saldoTx(C.secundario)}. El saldo de bienes no coincide con el de la primera ficha porque el balance de pagos los registra y los valúa de otra manera. ` +
      (s.length ? `Desde ${C.desde}, la cuenta corriente tuvo superávit en ${s.length} ${s.length === 1 ? "año" : "años"}: ${lista(s.map(String))}.` : `Desde ${C.desde}, la cuenta corriente no tuvo superávit en ningún año.`) +
      (C.trim ? ` En el ${trimTx(C.trim)}, el último publicado, el saldo fue de ${saldoTx(C.trim_total)}.` : ""); })(),
  // la justicia (24 de octubre de 2026): casos de la Corte Suprema, jueces, fiscalías y defensorías federales. Las cifras salen de
  // R.justicia (02_procesar.py), que arma las tablas y explica cada fuente
  "corte-casos": `En ${R.justicia.corte.hasta} llegaron a la Corte Suprema ${n0(R.justicia.corte.ingresados)} casos, ${n1(R.justicia.corte.veces_ingresados)} veces ` +
    `los de ${R.justicia.corte.desde}, y la Corte resolvió ${n0(R.justicia.corte.resueltos)} con ${n0(R.justicia.corte.fallos)} fallos: un fallo puede cerrar varios casos iguales a la vez. El ${pct(R.justicia.corte.previsional_pct)} de los casos que llegaron fue a la secretaría que trata los temas previsionales, como jubilaciones y pensiones. ` +
    (R.justicia.corte.saldo_desde ? `Desde ${R.justicia.corte.saldo_desde} llegan cada año más casos de los que se resuelven: entre ${R.justicia.corte.saldo_desde} y ` +
      `${R.justicia.corte.hasta} entraron ${n0(R.justicia.corte.saldo)} casos más de los que se resolvieron. ` : "") +
    `El año con más casos resueltos fue ${R.justicia.corte.max_res_anio}, con ${n0(R.justicia.corte.max_res)}, y el de menos, ${R.justicia.corte.min_res_anio}, ` +
    `con ${n0(R.justicia.corte.min_res)}.`,
  "jueces-federales": (() => { const F = R.justicia.federal;
    return `En ${F.fecha}, la Justicia Federal tenía ${n0(F.cargos)} cargos de juez en ${n0(F.organos)} juzgados, cámaras y tribunales orales que funcionan. De los cargos sin titular, ${n0(F.subrogante)} están ` +
      `cubiertos por un subrogante: otro juez, un conjuez o un secretario designado para reemplazar al titular. Los otros ${n0(F.sin_cubrir)} no tienen a nadie designado. ` +
      `En ${F.fecha_ant}, el ${pct(F.pct_sin_titular_ant)} de los cargos estaba sin titular. Por habitante, ${F.max.territorio} tiene ${n1(F.max.valor)} cargos cada 100.000 ` +
      `habitantes` + (F.max.codigo === "02" ? `, porque ahí están también los tribunales federales que atienden casos de todo el país,` : "") +
      ` y ${F.min.territorio}, ${n1(F.min.valor)}. El promedio del país es ${n1(F.cada_100mil)}.`; })(),
  "fiscalias-federales": (() => { const M = R.justicia.mp, f = T.fiscalias_defensorias_federales,
      tot = d => d.fiscalias_cada_100mil + d.defensorias_cada_100mil,
      mx = f.reduce((a, d) => tot(d) > tot(a) ? d : a), mn = f.reduce((a, d) => tot(d) < tot(a) ? d : a);
    return `Las fiscalías investigan los delitos federales y acusan. Las defensorías públicas oficiales defienden a quien no tiene un abogado particular. Cada fiscalía o defensoría puede tener más de un cargo. ` +
      `En ${M.fecha}, ${n0(M.fiscalias_cargos_sin_titular)} de los ${n0(M.fiscalias_cargos)} cargos de fiscal no tenían titular, y ${n0(M.defensorias_cargos_sin_titular)} ` +
      `de los ${n0(M.defensorias_cargos)} cargos de defensor. Sumando fiscalías y defensorías, ${mx.territorio} tiene ${n1(tot(mx))} cada 100.000 habitantes y ${mn.territorio}, ${n1(tot(mn))}.`; })(),
  "cortes-provinciales": (() => { const P = R.justicia.prov, v = P.cortes_vacantes.map((c, i) => `el de ${c.territorio}${i ? "," : " tenía ocupados"} ${c.ministros} de ${c.ley}`);
    const lista = v.length > 1 ? v.slice(0, -1).join(", ") + " " + yE(v.at(-1)) : v[0] || "";
    return `En ${P.cortes_ley} de los 24 máximos tribunales se pudo leer en la ley cuántos lugares tienen. De ellos, ${P.cortes_completas} tenían todos sus lugares ocupados ` +
      `al 31 de octubre de ${P.anio}` + (lista ? `. ${lista.replace(/^el/, "El")}` : "") +
      `. De las ${n0(P.ministros)} personas que integraban los máximos tribunales de las provincias y de CABA, ${n0(P.ministras)} eran mujeres. La Corte Suprema de la Nación tiene hoy ` +
      `${R.corte.hoy.length} de los ${R.corte.ley_hoy} jueces que fija la ley.`; })(),
  "justicia-provincial": (() => { const P = R.justicia.prov;
    return `Las justicias de las provincias y de CABA sumaban ${n0(P.magistratura)} jueces, ${n0(P.fiscales)} fiscales y ${n0(P.defensores)} defensores, sin contar la justicia federal. Por habitante, ` +
      `${P.max.magistratura.territorio} tiene la cifra más alta de jueces, ${n1(P.max.magistratura.valor)} cada 100.000 habitantes, y ${P.min.magistratura.territorio} ` +
      `la más baja, ${n1(P.min.magistratura.valor)}. La diferencia depende en parte de cuántos juzgados de paz tiene cada provincia` + (P.min.magistratura.territorio === "CABA" ? `. En CABA, además, la mayor parte de la justicia ordinaria es la Justicia Nacional, que este conteo no incluye` : "") + `. En fiscales, el promedio del ` +
      `país${P.mp_unico.length ? `, sin ${P.mp_unico.map(m => m.territorio).join(" ni ")},` : ""} es ${n1(P.pais.fiscales)} cada 100.000 habitantes, y en defensores, ${n1(P.pais.defensores)}.`; })(),
  // bancas de mujeres (fuentes nuevas aprobadas por el autor el 14 de noviembre de 2026): la cifra destacada dice la parte del Congreso
  "mujeres-congreso": `Hoy hay ${MJC.diputadas} diputadas en ${MJC.dip_bancas} bancas (${pct(MJC.dip)}) y ${MJC.senadoras} senadoras en ${MJC.sen_bancas} ` +
    `(${pct(MJC.sen)}). Por provincia, contando sus diputados y sus senadores, la parte de mujeres va de ${pct(MJC.min[1])} en ${MJC.min[0]} a ` +
    `${pct(MJC.max[1])} en ${MJC.max[0]}. Las delegaciones chicas cambian mucho con una sola banca.`,
  "mujeres-congreso-serie": `En ${MJC.ini}, las mujeres tenían el ${pct(MJC.dip_ini)} de las bancas de Diputados y el ${pct(MJC.sen_ini)} del Senado. ` +
    `La ley de cupo de 1991 obligó a poner al menos un 30% de mujeres en lugares con chances en las listas, y desde la elección de 1993 ` +
    `la parte de diputadas creció (${pct(MJC.dip_93)} en 1993). En el Senado el salto llegó en 2001, con la primera elección directa. Desde ` +
    `2019 rige la ley de paridad, que obliga a alternar mujeres y varones en las listas. Hoy, ${pct(MJC.dip)} en Diputados y ${pct(MJC.sen)} en el Senado.`,
  "tarifa-luz": LEAD["tarifa-luz"]("250"),
  // muertes en el tránsito (fuentes nuevas aprobadas por el autor el 14 de noviembre de 2026): la cifra destacada dice la provincia con la tasa
  // más alta, el texto empieza por el país
  transito: `De ${TRN.desde} a ${TRN.hasta} murieron en el país unas ${n0(TRN.por_anio)} personas por año en siniestros viales, según el SNIC: ` +
    `${n1(TRN.pais)} cada 100.000 habitantes. La tasa más baja es la de ${TRN.min}, ${n1(TRN.min_v)}, y la más alta es ${n1(TRN.veces)} veces esa.`,
  "transito-serie": `En ${TRN.ult} murieron ${n0(TRN.ult_v)} personas en siniestros viales en el país, según el SNIC. Desde ${TRN.serie_desde}, el año con más ` +
    `muertes fue ${TRN.serie_max}, con ${n0(TRN.serie_max_v)}, y el de menos, ${TRN.serie_min}, con ${n0(TRN.serie_min_v)}.`,
  // la cifra destacada dice la primera causa del país: el texto compara las provincias con la tasa ajustada y explica por qué difiere de la bruta
  "causas-muerte": `Ajustada por edad, la mortalidad va de ${n0(CM.min_v)} muertes por año cada 100.000 habitantes en ${CM.min} a ${n0(CM.max_v)} en ${CM.max}. ` +
    `Sin ajustar por edad, la más alta es la de ${CM.bruta_max} (${n0(CM.bruta_max_v)}${CM.bruta_max === EV.max ? ", con la población más envejecida" : ""})` +
    ` y la más baja, la de ${CM.bruta_min} (${n0(CM.bruta_min_v)}${CM.bruta_min === EV.min ? ", la más joven" : ""}). ` +
    `Por causa, después de ${CM_FRASE[CMG[0].k]} vienen ${CM_FRASE[CMG[1].k]} (${pct(CMG[1].pct)} de las muertes) ${yE(CM_FRASE[CMG[2].k])} (${pct(CMG[2].pct)}).`,
  // el capítulo "De qué se muere" (7 de diciembre de 2026): el ranking de todos y todas las edades, la serie desde 1979 en tasas y en
  // porcentajes, las muertes por año desde 1914 con la historia larga, la causa más frecuente de cada edad y las causas poco precisas
  "causas-ranking": dmRanking(DM.muertes_ult, "personas", DM.top, DM.poco_pct),
  "causas-historia": `Ajustada por edad, la mortalidad del país ${DM.tasa_cambio < 0 ? "bajó" : "subió"} de ${n0(DM.tasa_1979)} muertes por año cada ` +
    `100.000 habitantes en ${DM.desde} a ${n0(DM.tasa_ult)} en ${DM.ult}, un ${pct(Math.abs(DM.tasa_cambio))} ${DM.tasa_cambio < 0 ? "menos" : "más"}. ` +
    (DM_BAJA ? `La baja más grande fue la de ${CM_FRASE[DM_BAJA]}, de ${n0(DM.grupos_1979[DM_BAJA].tasa)} a ${n0(DM.grupos_ult[DM_BAJA].tasa)}. ` : "") +
    (DM_SUBE ? `La tasa de ${CM_FRASE[DM_SUBE]} subió, de ${n0(DM.grupos_1979[DM_SUBE].tasa)} a ${n0(DM.grupos_ult[DM_SUBE].tasa)}. ` : "") +
    `En ${DM.covid_max_anio}, con ${n0(DM.covid_max)} muertes por COVID-19 (el ${pct(DM.covid_max_pct)} del total), la tasa ajustada llegó a ` +
    `${n0(DM.covid_tasa)}, contra ${n0(DM.antes_tasa)} en ${DM.antes_covid}.`,
  "causas-historia-pct": `En ${DM.ult}, los grupos de causas con más muertes fueron ` +
    dmListaY(DM_TOP_G.map(k => `${CM_FRASE[k]} (${pct(DM.grupos_ult[k].pct)})`)) + `. En ${DM.desde} eran el ` +
    dmListaY(DM_TOP_G.map(k => pct(DM.grupos_1979[k].pct))) + `, en ese orden. La población envejeció y por eso hay más muertes de las causas ` +
    `que llegan con la edad: el porcentaje no dice si el riesgo de morir de cada causa subió o bajó, la tasa ajustada sí.`,
  "defunciones-siglo": `En ${DM.hist_desde} se registraron ${n0(DM.hist_primero)} muertes en el país y en ${DM.hist_hasta}, ${n0(DM.hist_ultimo)}. ` +
    `Hay más muertes porque la población es mucho más grande y más vieja, pero el riesgo de morir bajó: según Grushka (2014), la esperanza de ` +
    `vida al nacer pasó de ${n1(DMH.ev_1914)} años entre 1913 y 1915 a ${n1(DMH.ev_1947)} entre 1946 y 1948, y la mortalidad ajustada por edad ` +
    `bajó un ${pct((1 - DMH.std_2010 / DMH.std_1960) * 100)} entre 1960 y 2010. Según Accinelli y Müller, entre 1913 y 1915 se vivía ` +
    `${n1(DMH.ev_bsas_1914 - DMH.ev_noa_1914)} años menos en el Noroeste que en Buenos Aires, y entre 1969 y 1971, ${n1(DMH.ev_bsas_1970 - DMH.ev_noa_1970)}.`,
  "causas-edad": dmEdades(),
  "poco-precisas": `De ${DM.tri_desde} a ${DM.ult}, el ${pct(DM.poco_pais)} de las muertes del país se registró con una causa poco precisa: ` +
    `un síntoma, un paro cardíaco, una insuficiencia cardíaca o respiratoria, una sepsis o una causa desconocida, que no dicen qué enfermedad ` +
    `llevó a la muerte. Va del ${pct(DM.poco_min_v)} en ${DM.poco_min} al ${pct(DM.poco_max_v)} en ${DM.poco_max}. Donde esa parte es más alta, ` +
    `las demás causas parecen más bajas de lo que son.`,
  "poco-precisas-serie": `En ${DM.cie10_desde}, el ${pct(DM.poco_1997)} de las muertes del país se registró con una causa poco precisa, y en ` +
    `${DM.ult}, el ${pct(DM.poco_ult)}. Las de causa mal definida (síntomas y causa desconocida) fueron el ${pct(DM.mal_def_ult)} en ${DM.ult}.`,
  // chicos de 5 a 14 años: la cifra destacada dice cuánto cambian en el país, el texto da las cantidades, las provincias y los nacimientos
  "chicos-escuela": `En ${ESC.anio} hay ${n1(ESC.hoy / 1e6)} millones de chicos de 5 a 14 años en el país. Según las proyecciones del INDEC, en ${ESC.anio_fin} van a ser ` +
    `${n1(ESC.fin / 1e6)} millones, unos ${n0(Math.round(Math.abs(ESC.var) / 1000) * 1000)} ${ESC.var < 0 ? "menos" : "más"}. ` +
    (ESC.suben.length ? `Suben solo en ${lista(ESC.suben)}. ` : ESC.n_bajan === 24 ? "Bajan en las 24 jurisdicciones. " : "") +
    `La que más ${ESC.min_v < 0 ? "baja" : "sube"} en proporción es ${ESC.min_v < 0 ? ESC.min : ESC.max} (${conSigno(ESC.min_v < 0 ? ESC.min_v : ESC.max_v)}) ` +
    `y la que menos ${ESC.max_v < 0 ? "baja" : "cambia"}, ${ESC.max} (${conSigno(ESC.max_v)}). ` +
    `Los chicos de 5 a 14 años de ${ESC.anio_fin} son los que nazcan entre ${ESC.nacen_desde} y ${ESC.nacen_hasta}. ` +
    `Entre ${nac.anio_pico} y ${nac.anio_ult} los nacimientos ya bajaron ${pct(Math.abs(nac.caida))}, según las estadísticas vitales de la DEIS.`,
  // la cifra destacada ya dice cuánto crece el país: el texto va a las provincias que pierden, a la que más crece y a las que pierden peso
  "poblacion-proy": (PPY.pierden.length === 1 && PPY.pierden[0] === PPY.min
      ? `${PPY.min} es la única jurisdicción que pierde habitantes hasta ${PPY.anio_fin}: unas ${n0(Math.round(Math.abs(PPY.min_personas) / 1000) * 1000)} personas menos que en ${PPY.anio} (${conSigno(PPY.min_v)}). `
      : PPY.pierden.length ? `Pierden habitantes hasta ${PPY.anio_fin} ${lista(PPY.pierden)}. La que más pierde en proporción es ${PPY.min} (${conSigno(PPY.min_v)}). `
      : `Todas las jurisdicciones suman habitantes hasta ${PPY.anio_fin}. La que menos crece es ${PPY.min} (${conSigno(PPY.min_v)}). `) +
    `La que más crece en proporción es ${PPY.max} (${conSigno(PPY.max_v)}). ` +
    (PPY.debajo.length ? `${lista(PPY.debajo)} ${PPY.debajo.length > 1 ? "crecen" : "crece"} menos que el país, así que ${PPY.debajo.length > 1 ? "pierden" : "pierde"} peso en el total` +
      (PPY.debajo.includes("Buenos Aires") && PPY.pba_pct_fin < PPY.pba_pct_hoy ? `. La provincia de Buenos Aires pasa de tener el ${pct(PPY.pba_pct_hoy)} de los habitantes del país al ${pct(PPY.pba_pct_fin)}.` : ".") : ""),
  // la cifra destacada ya dice el total y el promedio del país: el texto va a las provincias
  empresas: LEAD["empresas"]("cada_1000"),
  // la cifra destacada ya dice cuántas abrieron y cerraron: el texto empieza por las tasas
  dinamica: `En ${EM.ult}, la tasa de entrada, las empresas que abrieron sobre todas las activas en el año, fue de ${pct(EM.te)}, y la de salida, las que cerraron, de ${pct(EM.ts)}. Cada empresa cuenta una sola vez, en la provincia donde declara más personal. ` +
    `El cambio neto fue ${EM.neta >= 0 ? "positivo" : "negativo"}, de ${n1(Math.abs(EM.neta))} puntos, y ${EM.positivas < 12 ? "solo " : ""}${EM.positivas === 1 ? "una jurisdicción tuvo" : EM.positivas + " jurisdicciones tuvieron"} más aperturas que cierres. ` +
    `La tasa de entrada más alta de la serie fue de ${pct(EM.te_max)}, en ${EM.te_max_anio}. Desde ${EM.ini}, cerraron más empresas de las que abrieron en ${EM.anios_negativos} años.`,
  rotacion: `Entre el ${trim(RO.desde)} y el ${trim(RO.hasta)}, el ${pct(RO.total_largo)} de las personas asalariadas llevaba más de cinco años en su empleo. ` +
    `Llevar un año o menos es más común entre quienes tienen menos de 25 años (${pct(RO.jovenes)}), en los empleos sin descuento jubilatorio (${pct(RO.sin_desc)}, contra ${pct(RO.con_desc)} en los registrados) y en los hogares del quintil de menores ingresos (${pct(RO.q1)}, contra ${pct(RO.q5)} en el de mayores ingresos). ` +
    `Según el tipo de trabajo, es más común en el empleo privado (${pct(RO.privado)}) que en el estatal (${pct(RO.estatal)}), en los lugares donde trabajan hasta cinco personas (${pct(RO.chico)}, contra ${pct(RO.grande)} donde trabajan más de 40) y en las tareas no calificadas (${pct(RO.no_calif)}, contra ${pct(RO.profesional)} en las profesionales).`,
  piramide: `En ${PI.anio}, la mitad de la población del país tiene menos de unos ${PI.edad_mediana_hoy} años: es la edad mediana. Según las proyecciones del INDEC, en ${PI.anio_fin} esa edad mediana llegará a unos ${PI.edad_mediana_fin} años y los menores de 15 pasarán de ser el ${pct(PI.menores15_hoy)} al ${pct(PI.menores15_fin)} de la población. La base de la pirámide se angosta porque nacen menos chicos y la parte de arriba se ensancha porque se vive más.`,
  // pensiones por invalidez (etapa 42): los textos de las vistas "Cantidad" y "Evolución" los arma el dibujo
  "pensiones-invalidez": `En ${MESES[PIN.prov_mes - 1]} de ${PIN.prov_anio} había ${n1(PIN.pais_cada_1000)} pensiones no contributivas por invalidez cada 1.000 habitantes en el país. ` +
    `${PIN.top} tenía la proporción más alta, ${n1(PIN.top_v)} cada 1.000, y ${PIN.low} la más baja, ${n1(PIN.low_v)}. La provincia de Buenos Aires tenía el ${pct(PIN.pba_pct)} de todas las pensiones.`,
  // seguro de desempleo (etapa 42): los textos de "Frente al empleo registrado" y "Evolución" los arma el dibujo
  desempleo: DS ? `En ${MESES[DS.prov_mes - 1]} de ${DS.prov_anio} cobraban el seguro de desempleo ${n1(DS.pais_1000)} de cada 1.000 habitantes del país. ` +
    `${DS.top} tenía la proporción más alta, ${n1(DS.top_v)} cada 1.000, y ${DS.low} la más baja, ${n1(DS.low_v)}. La provincia de Buenos Aires tenía el ${pct(DS.pba_pct)} de los beneficiarios.` : "",
  // Asignación Universal por Hijo (etapa 42): el texto de "Cobertura" lo arma el dibujo
  auh: `En ${MESES[AU.mes - 1]} de ${AU.anio}, ${n0(AU.beneficios)} chicos recibían la AUH, ${n1(AU.pais_100)} cada 100 menores de 18 años. La cobraban ${n0(AU.titulares)} ` +
    `titulares. ${AU.top} tenía la proporción más alta, ${n1(AU.top_v)} cada 100, y ${AU.low} la más baja, ${n1(AU.low_v)}.`,
  // haberes frente al salario (etapa 42): el texto de la vista "A precios de hoy" lo arma el dibujo
  haberes: `En ${HB.anio}${HB.meses < 12 ? `, hasta ${MESES[HB.meses - 1]},` : ""} el haber mínimo de ANSES con los refuerzos que se pagan aparte equivalía al ${pct(HB.pct_min_ad)} del salario ` +
    `promedio de los asalariados registrados, y sin ellos, al ${pct(HB.pct_min)}. La jubilación promedio, al ${pct(HB.pct_jub)}. Desde ${HB.ini}, el haber mínimo con refuerzos ` +
    `llegó a su punto más alto en ${HB.max_pct.anio}, con el ${pct(HB.max_pct.v)} del salario, y al más bajo en ${HB.min_pct.anio}, con el ${pct(HB.min_pct.v)}.`,
  // f-hogares y f-actividad, unidas (R7): la cifra destacada ya dice cuánto crecieron la demanda total y la actividad. El texto da la demanda
  // del último año, la parte de los hogares y cómo creció cada tipo de usuario frente a la economía (la otra vista del gráfico)
  hogares: `En ${e.anio_ult}, el país demandó ${n0(e.gwh_ult)} gigavatios hora (GWh) de electricidad, y los hogares fueron el ${pct(e.pct_res_ult)}. En ${e.anio_ini} eran el ${pct(e.pct_res_ini)}. ` +
    `Desde ${e.anio_ini}, la demanda de los hogares ${creceCae(e.crec_res)}, ${e.crec_res > e.crec_emae ? "más" : "menos"} que la actividad económica, ` +
    `y la del resto de los usuarios ${creceCae(e.crec_resto)}, ${e.crec_resto > e.crec_emae ? "más" : "menos"} que la economía.` +
    enLoQueVa(R.ytd.demanda, e.anio_ult, "la demanda total", "subió", "bajó"),
  // la cifra destacada ya dice la diferencia entre el mes de más demanda y el de menos: el texto empieza por los dos picos y da los gigavatios hora
  meses: `El año tiene dos picos de demanda eléctrica, uno por refrigeración en verano y otro por calefacción en invierno. En promedio entre ${e.meses_desde} y ${e.meses_hasta}, ` +
    `${e.mes_max} fue el mes de mayor demanda, con ${n0(Math.max(...T.energia_estacionalidad.map(r => r.gwh)))} gigavatios hora (GWh), y ${e.mes_min} el de menor, ` +
    `con ${n0(Math.min(...T.energia_estacionalidad.map(r => r.gwh)))}.`,
  nacimientos: `En ${nac.anio_ult} se registraron ${n0(nac.n_ult)} nacimientos, ${pct(Math.abs(nac.caida))} menos que en ${nac.anio_pico}, el año con más nacimientos desde ${nac.anio_ini} (${n0(nac.pico)}). El gráfico toma ${nac.anio_ini} como base 100. En el conjunto de los 38 países de la OCDE, la baja entre ${nac.anio_pico} y ${nac.ocde_ult} fue de ${pct(Math.abs(nac.ocde_caida))}.`,
  // la cifra destacada ya dice la parte del último año: el texto empieza por la del primero, sin repetirla
  adolescentes: `En ${nac.anio_ini}, ${n1(nac.pct_ini)} de cada 100 nacimientos del país eran de madres menores de 20 años. En cantidad, el máximo desde ${nac.anio_ini} fue de ${n0(nac.ado_pico)} nacimientos, en ${nac.ado_anio_pico}. En ${nac.anio_ult} fueron ${n0(nac.ado_ult)}, ${pct(Math.abs(nac.ado_caida))} menos.`,
  suicidio: `En ${s.anio}, el SNIC registró ${n0(s.casos)} suicidios, una tasa de ${n1(s.tasa)} por cada 100.000 habitantes de 5 años y más. En ${s.anio-1}, la tasa había sido de ${n1(s.tasa_prev)}. La de los varones fue de ${n1(s.tasa_v)} y la de las mujeres, de ${n1(s.tasa_m)}.`,
  // sin nombrar la tasa más alta ni la más baja (decisión del autor del 24 de noviembre de 2026): sin ranking, como piden las recomendaciones
  // para informar sobre suicidio. El mapa agrupa sin ordenar, y el valor de cada jurisdicción está al pasar el mouse y en «Ver tabla»
  "suicidio-prov": `En ${s.anio}, la tasa nacional fue de ${n1(s.tasa)} suicidios por cada 100.000 habitantes de 5 años y más. El mapa agrupa a las jurisdicciones en cinco tramos con casi la misma cantidad cada uno. ` +
    `En las de menos habitantes, unos pocos casos más o menos cambian mucho la tasa de un año a otro.`,
  edad: `Sobre ${n0(s.n_sat)} casos registrados entre ${s.sat_desde} y ${s.sat_hasta} con edad y sexo conocidos, el ${pct(s.pct_varones)} fueron varones y el ${pct(s.pct_jovenes)} tenía entre 15 y 29 años.`,
  muertes: `En ${s.anio}, el SNIC registró ${n0(s.casos)} suicidios, ${n0(s.homicidios)} homicidios dolosos y ${n0(s.viales)} muertes en siniestros viales. Por cada homicidio hubo ${n1(s.razon_hom)} suicidios. Desde ${s.anio_cruce} los suicidios superan cada año a las muertes viales. El último dato del Registro Nacional de Femicidios de la Justicia Argentina es de ${R.femicidios.anio}: ${n0(R.femicidios.n)} víctimas directas.`,
  empleo: `En ${em.mes} había ${n1(em.total_millones)} millones de personas asalariadas registradas en el sector privado. En doce meses, el total del país ${signo(em.var_nac)} y el empleo creció ${deLas24(em.suben)}. El registro cuenta a cada persona en la provincia donde la declara su empleador: por eso CABA suma a muchas personas que viven en el Gran Buenos Aires.`,
  // la cifra destacada ya dice la tasa del último año: el texto empieza por la de los años anteriores
  mortalidad: `En ${mo.anio_inicio}, la tasa de mortalidad infantil del país era de ${n1(mo.tasa_inicio)} muertes de menores de un año cada 1.000 nacidos vivos. El gráfico compara promedios de tres años: en el de ${mo.tri_act}, la tasa más alta fue la de ${mo.top} (${n1(mo.top_v)}) y la más baja, la de ${mo.low} (${n1(mo.low_v)}). La tasa bajó ${deLas24(mo.bajan)} frente al promedio de ${mo.tri_base}.`,
  // la cifra destacada ya dice las tarjetas del último mes: el texto empieza por cómo cambió en un año
  sube: (su.var_anual == null ? "" : `En ${su.mes} se usaron por día hábil ${pct(Math.abs(su.var_anual))} ${su.var_anual < 0 ? "menos" : "más"} tarjetas SUBE distintas que en ${su.mes_prev}. `) +
    `En los primeros días hábiles de marzo de 2020, antes del aislamiento, se usaban ${n2(su.pre_millones)} millones de tarjetas por día hábil` +
    (su.vs_pre == null ? ". " : `: en ${su.mes} se usaron ${pct(Math.abs(su.vs_pre))} ${su.vs_pre < 0 ? "menos" : "más"}. `) +
    `La SUBE, el Sistema Único de Boleto Electrónico, funciona en el Área Metropolitana de Buenos Aires y en decenas de ciudades del interior, pero no en las que tienen un sistema de pago propio.`,
  // la cifra destacada ya dice el puntaje en matemática: el texto empieza por lectura y ciencias
  pisa: `En PISA ${pz.anio}, los estudiantes de 15 años de la Argentina obtuvieron en promedio ${pz.lec} puntos en lectura y ${pz.cie} en ciencias. El promedio de los países de la OCDE fue de ${pz.ocde_lec} y ${pz.ocde_cie} puntos. Frente a ${pz.anio_prev}, el puntaje de la Argentina ${cambio(pz.var_mat)} en matemática, ${cambio(pz.var_lec)} en lectura y ${cambio(pz.var_cie)} en ciencias.`,
  // la cifra destacada ya dice la tasa del país en el último año: el texto empieza por la del primero
  escolarizacion: `En ${es.ini}, el ${pct(es.pais_ini)} de los adolescentes del país en edad de cursar la secundaria estaba matriculado en ese nivel. Desde entonces, la tasa subió ${deLas24(es.suben)}${es.bajan.length && es.bajan.length <= 3 ? ` y bajó en ${lista(es.bajan)}` : ""}. La comparación cruza un quiebre de serie: desde 2022, la población de referencia sale del Censo 2022. ` +
    `En ${es.fin}, la tasa más alta fue la de ${es.top} (${pct(es.top_v)})` + (es.top_excluidos.length ? `, sin contar ${lista(es.top_excluidos)}, donde llega casi al 100% por diferencias entre la matrícula y la población estimada` : "") +
    `. La más baja fue la de ${es.low} (${pct(es.low_v)}).`,
  // la cifra destacada ya dice el porcentaje en matemática: el texto empieza por lengua
  aprender: `En matemática, el ${pct(ap.mat_debajo)} de los estudiantes de 6° grado de primaria del país quedó por debajo del nivel básico en Aprender ${ap.anio}. Por provincia, la parte con nivel satisfactorio o avanzado en matemática fue más alta en ${ap.top} (${pct(ap.top_v)}) y más baja en ${ap.low} (${pct(ap.low_v)}). En lengua, el ${pct(ap.len)} del país alcanzó un nivel satisfactorio o avanzado.`,
  // la cifra destacada ya dice la parte del territorio protegida: el texto empieza por cuántas áreas son y cuánto cubren
  protegida: `En ${nt.anio} había ${n0(nt.areas)} áreas protegidas nacionales, provinciales y con designación internacional. Cubrían ${n1(nt.ha_millones)} millones de hectáreas de tierra firme, unos ${n0(nt.m2_pais)} metros cuadrados (m²) por habitante. ` +
    `${nt.top} tenía protegido el ${pct(nt.top_v)} de su superficie${conVeces(nt.top_v, nt.pct)} y ${nt.low}, el ${pct(nt.low_v)}${conVeces(nt.low_v, nt.pct)}. Por habitante, la superficie protegida va de ${n0(nt.m2_top_v)} m² en ${nt.m2_top} a ${n1(nt.m2_low_v)} m² en ${nt.m2_low}. ` +
    `La fuente suma la superficie de cada designación, así que una misma zona puede contarse más de una vez.`,
  // la cifra destacada ya dice cuántas áreas tiene Parques Nacionales: el texto da sus nombres y su superficie
  parques: `Los primeros parques nacionales, ${nt.pn_primeras}, se crearon en ${nt.pn_primera_anio}. Hoy las áreas protegidas de la Administración de Parques Nacionales suman ${n1(nt.pn_total_millones)} millones de hectáreas: ${n1(nt.pn_terr_millones)} millones en tierra y ${n1(nt.pn_mar_millones)} millones en el mar. La más grande en tierra es ${nt.pn_mayor}, creada en ${nt.pn_mayor_anio}, con ${n0(nt.pn_mayor_ha)} hectáreas. La más reciente es ${nt.pn_ultima}, de ${nt.pn_ultima_anio}.`,
  // la cifra destacada ya dice el área con más especies: el texto empieza por la segunda
  especies: `La segunda área protegida nacional con más especies animales registradas es ${nt.esp_2}, con ${n0(nt.esp_2_v)}. ` +
    `El número depende también de cuánto se estudió cada área: las más antiguas e investigadas acumulan más registros, así que no mide por sí solo cuántas especies viven en ella.`,
  // la cifra destacada ya dice las visitas del último año: el texto empieza por la parte de quienes no residen en el país
  visitas: `En ${nt.vis_anio}, el ${pct(nt.vis_nr_pct)} de las visitas a los parques nacionales fue de personas que no residen en el país. El máximo de la serie fue en ${nt.vis_max_anio}, con ${n0(nt.vis_max)} visitas, y el mínimo en ${nt.vis_min_anio}, con ${n0(nt.vis_min)}. ` +
    `${nt.ytd_frase}, según esta fuente, las visitas ${movio(nt.ytd_var)} frente a los mismos meses del año anterior. ` +
    `La pestaña de cada parque usa otra fuente, el tablero de la Secretaría de Turismo y Ambiente, y su comparación de lo que va del año puede dar otro resultado.`,
  // la cifra destacada ya dice los turistas del último año completo: el texto empieza por los últimos doce meses
  receptivo: `En los doce meses hasta ${tu.doce_hasta} llegaron ${n0(tu.doce)} turistas que viven fuera del país, ${pct(Math.abs(tu.doce_var))} ${tu.doce_var < 0 ? "menos" : "más"} que en los doce meses anteriores. El máximo de la serie anual fue en ${tu.max_anio}, con ${n0(tu.max)}.`,
  // la cifra destacada ya dice los viajeros del último año: el texto empieza por la parte que no residía en el país
  hoteles: `El ${pct(tu.eoh_nr_pct)} de los viajeros que se hospedaron en hoteles y parahoteles de las localidades relevadas en ${tu.eoh_anio} no residía en el país. ${tu.eoh_reg} fue la región con más viajeros, con el ${pct(tu.eoh_reg_pct)} del total. El máximo de la serie fue en ${tu.eoh_max_anio}, con ${n1(tu.eoh_max)} millones.`,
  // la cifra destacada ya dice los turistas de la jurisdicción más visitada: el texto empieza por la más visitada en relación con su población
  // la cifra destacada ya dice la más alta cada 1.000 habitantes (E11): el texto empieza por la cantidad
  eti: `En cantidad, la jurisdicción más visitada en ${tu.eti_anio} por los turistas del exterior que se fueron del país por Ezeiza o Aeroparque fue ${tu.eti_top}, ` +
    `con ${n0(tu.eti_top_v)}, y la segunda, ${tu.eti_2}, con ${n0(tu.eti_2_v)}.`,
  // la cifra destacada ya dice la pobreza del último semestre: el texto empieza por la indigencia
  pobreza: `En el ${R.pobreza.sem}, el ${pct(R.pobreza.ind)} de las personas de los 31 aglomerados urbanos que releva la EPH estaba bajo la línea de indigencia. Un año antes, en el ${R.pobreza.sem_prev}, la pobreza era ${R.pobreza.pob > R.pobreza.pob_prev ? "más baja" : R.pobreza.pob < R.pobreza.pob_prev ? "más alta" : "igual"}: ${pct(R.pobreza.pob_prev)}. La indigencia era del ${pct(R.pobreza.ind_prev)}. El valor más alto de la pobreza en la serie fue ${pct(R.pobreza.max)}, en el ${R.pobreza.max_sem}.`,
  // chicos en hogares pobres (fuentes nuevas aprobadas por el autor el 14 de noviembre de 2026): la cifra destacada dice la pobreza de 0 a 17
  // años, el texto la compara con la de toda la población y con la serie
  "pobreza-ninez": `En el mismo semestre, la pobreza de toda la población era de ${pct(PNZ.ptotal)}: la de los chicos es ${n1(PNZ.veces)} veces esa` +
    `${PNZ.siempre_mas ? ", y fue más alta en todos los semestres de la serie" : ""}. Un año antes, en el ${PNZ.anterior}, era de ${pct(PNZ.p0_17_ant)}. ` +
    `La más alta de la serie fue ${pct(PNZ.max_v)}, en el ${PNZ.max}, y la más baja, ${pct(PNZ.min_v)}, en el ${PNZ.min}. El ${pct(PNZ.i0_17)} de los chicos ` +
    `vivía bajo la línea de indigencia.`,
  "pobreza-ninez-edad": `En el ${PNZ.fin} vivía en hogares pobres el ${pct(PNZ.p0_5)} de los chicos de 0 a 5 años, el ${pct(PNZ.p6_11)} de los de 6 a 11 ` +
    `y el ${pct(PNZ.p12_17)} de los de 12 a 17. En las personas de 65 años y más, el ${pct(PNZ.p65_y_mas)}.`,
  // la cifra destacada ya dice las motos y los autos del último año: el texto empieza por lo que va del año
  patentes: `Entre ${au.ytd} se inscribieron en los registros del país ${pct(Math.abs(au.ytd_var))} ${au.ytd_var < 0 ? "menos" : "más"} autos nuevos que en el mismo período del año anterior. El máximo de autos de la serie fue en ${au.max_anio}, con ${n0(au.max)}, y el mínimo en ${au.min_anio}, con ${n0(au.min)}. ` +
    `La serie de autos cuenta todos los automotores: también camionetas y vehículos de carga.` +
    (au.moto_excluidos.length ? ` El total de motos de ${au.anio} no incluye el dato de ${lista(au.moto_excluidos)}, que la ficha siguiente señala como un probable error de la fuente.` : ""),
  // la cifra destacada ya dice los autos cada 1.000 habitantes del país: el texto empieza por los extremos
  "patentes-prov": `En ${au.anio}, el valor más alto de autos nuevos inscriptos cada 1.000 habitantes fue el de ${au.top} (${n1(au.top_v)}) y el más bajo, el de ${au.low} (${n1(au.low_v)}). ` +
    `Cada inscripción se cuenta en la provincia del registro, que no siempre es donde se usa el vehículo. ` +
    `En motos, el valor más alto fue el de ${au.moto_top} (${n1(au.moto_top_v)})${sinContar("patentamientos_provincias.motos_1000", au.moto_excluidos)}. ` +
    `El promedio del país en motos fue de ${n1(au.motos_pais_1000)} cada 1.000 habitantes${au.moto_excluidos.length ? `, también sin ${au.moto_excluidos.length > 1 ? "esos datos" : "ese dato"}` : ""}.`,
  "electricidad-provincias": LEAD["electricidad-provincias"]("prov"),
  "electricidad-sectores": LEAD["electricidad-sectores"]("ind"),
  salarios: LEAD.salarios("prov"),
  "salario-docente": LEAD["salario-docente"]("prov"),
  "inversion-educativa": LEAD["inversion-educativa"]("alumno"),
  delitos: LEAD.delitos("tipo"),
  robos: LEAD.robos("robos"),
  homicidios: LEAD.homicidios("prov"),
  "sin-condena": LEAD["sin-condena"]("prov"),
  carceles: LEAD.carceles("serie"),
  // ---- gobierno (etapa 25)
  "cuentas-nacion": LEAD["cuentas-nacion"]("resultado"),
  recaudacion: LEAD.recaudacion("impuesto"),
  deuda: LEAD.deuda(),
  "empleo-publico": LEAD["empleo-publico"]("prov"),
  "impuestos-provinciales": LEAD["impuestos-provinciales"](),
  "pobreza-aglomerados": LEAD["pobreza-aglomerados"]("region"),
  "empresas-tamano": LEAD["empresas-tamano"]("tam"),
  // la informalidad (14 de noviembre de 2026): la cifra destacada dice la del último trimestre en el total de los 31 aglomerados
  informalidad: `La parte de los ocupados con un empleo informal iba del ${pct(INF.min[1])} en ${INF.min[0]} al ${pct(INF.max[1])} en ${INF.max[0]}. ` +
    `Solo en el ${INF.ultimo}, en el total de los 31 aglomerados, fue el ${pct(INF.pais_ultimo)}.`,
  desocupacion: LEAD.desocupacion("ciudad"),
  coparticipacion: LEAD.coparticipacion("hab"),
  sociedades: LEAD.sociedades("prov"),
  "escuelas-primarias": LEAD["escuelas-primarias"](),
  "escuelas-secundarias": LEAD["escuelas-secundarias"](),
  // la frase cambia con el signo de cada relación y, si dentro de la provincia con más departamentos la relación es mucho más débil, lo dice
  "privadas-aprender": `En los ${n0(PAP.deps)} departamentos con al menos ${n0(PAP.min)} alumnos de 6° grado evaluados en Aprender ${PAP.anio}, los que tienen ` +
    `una parte más grande de escuelas primarias privadas suelen tener ${PAP.r_mat >= 0 ? "más" : "menos"} alumnos con nivel satisfactorio o avanzado. La relación es ` +
    (fuerza(PAP.r_mat) === fuerza(PAP.r_len) ? `${fuerza(PAP.r_mat)} en matemática (correlación de ${n2(PAP.r_mat)}) y en lengua (${n2(PAP.r_len)}). `
      : `${fuerza(PAP.r_mat)} en matemática (correlación de ${n2(PAP.r_mat)}) y ${fuerza(PAP.r_len)} en lengua (${n2(PAP.r_len)}). `) +
    (Math.abs(PAP.prov_r_mat) < Math.abs(PAP.r_mat) - .2 ? `Buena parte es una diferencia entre provincias: dentro de ${PAP.prov}, la provincia con más ` +
      `departamentos con dato (${n0(PAP.prov_deps)}), la relación en matemática es ${fuerza(PAP.prov_r_mat)} (${n2(PAP.prov_r_mat)}). `
      : `Dentro de ${PAP.prov}, la provincia con más departamentos con dato (${n0(PAP.prov_deps)}), la relación en matemática es ${fuerza(PAP.prov_r_mat)} (${n2(PAP.prov_r_mat)}). `) +
    `En todo el país, el ${pct(PAP.mat_privado)} de los alumnos de las escuelas privadas alcanzó el nivel satisfactorio o avanzado en matemática, frente al ` +
    `${pct(PAP.mat_estatal)} en las estatales.`,
  "distancia-hospital": LEAD["distancia-hospital"]("hospital"),
  hospitales: LEAD.hospitales("hospitales"),
  medicos: LEAD.medicos("activos"),
  "cobertura-suelo": LEAD["cobertura-suelo"]("natural"),
  telefonia: LEAD.telefonia("prov"),
  "tv-paga": LEAD["tv-paga"]("prov"),
  abandono: LEAD.abandono("ab"),
  "deuda-provincias": LEAD["deuda-provincias"]("hab"),
  refugio: LEAD.refugio("anio"),
  supermercados: LEAD.supermercados("prov"),
  // ---- migraciones (etapa 25)
  "nacidos-otro-pais": LEAD["nacidos-otro-pais"]("prov"),
  "migracion-interna": LEAD["migracion-interna"](),
  "migracion-historia": LEAD["migracion-historia"](),
  radicaciones: LEAD.radicaciones("anio"),
  "argentinos-exterior": LEAD["argentinos-exterior"]("anio"),
  // ---- economía y precios (etapa 25)
  inflacion: LEAD.inflacion("doce"),
  "inflacion-rubros": LEAD["inflacion-rubros"]("division"),
  // el salario mínimo frente a la canasta (14 de noviembre de 2026): la cifra destacada dice la parte de la canasta total del último mes
  "salario-minimo": `En ${ESM.mes}, el salario mínimo, vital y móvil era de ${n0(ESM.smvm)} pesos por mes y la canasta básica total del hogar de ` +
    `referencia del INDEC, de ${n0(ESM.cbt_hogar)} pesos. Con un solo salario mínimo ese hogar pagaba ${pct(ESM.pct_cba)} de su canasta alimentaria` +
    (ESM.pct_anio_ant != null ? `, y un año antes pagaba ${pct(ESM.pct_anio_ant)} de la total` : "") + `. Desde ${ESM.desde}, el primer mes de la ` +
    `serie, el punto más alto fue ${ESM.max[0]}, con ${pct(ESM.max[1])} de la canasta total, y el más bajo, ${ESM.min[0]}, con ${pct(ESM.min[1])}.` +
    (ESM.fijado_hasta ? ` El Consejo del Salario ya fijó los aumentos hasta ${ESM.fijado_hasta}, cuando llegará a ${n0(ESM.fijado_valor)} pesos.` : ""),
  canastas: LEAD.canastas("region"),
  industria: LEAD.industria("industria"),
  crianza: LEAD.crianza("edad"),
  "salario-real": LEAD["salario-real"](),
  "socios-que": LEAD["socios-que"]("vende", SQ.ini),
  "valor-kilo": LEAD["valor-kilo"]("anual"),
  "precio-consumo": LEAD["precio-consumo"]("carne"),
  mayoristas: LEAD.mayoristas("doce"),
  "sectores-empleo": LEAD["sectores-empleo"]("uno"),
  emae: LEAD.emae("mes"),
  combustibles: LEAD.combustibles("nafta", "prov"),
  // la cifra destacada ya dice los nombres más elegidos: el texto empieza por los del primer año de la serie y cuántos bebés los recibieron
  nombres: `En ${cu.nom_anio} se inscribieron ${n0(cu.nena_n)} bebés con el nombre ${cu.nena} ${yE(n0(cu.varon_n))} con el nombre ${cu.varon}. ${cu.varon_prov} fue el nombre de varón más elegido en ${cu.varon_prov_n} de las 24 jurisdicciones${cu.varon_prov_empates ? `, sin contar ${cu.varon_prov_empates} con empate en el primer puesto` : ""}. ` +
    `En ${cu.nom_ini}, el primer año de la serie, los más inscriptos habían sido ${cu.nena0} para las nenas ${yE(cu.varon0)} para los varones.` +
    (cu.lionel_anio ? ` En ${cu.lionel_anio} se inscribieron ${n0(cu.lionel_max)} bebés llamados Lionel, ${veces(cu.lionel_max, cu.lionel_prev)} veces los del año anterior.` : ""),
  // la cifra destacada ya dice el consumo del último año y el del primero: el texto empieza por lo que va del año
  carne: `En ${cu.ca_anio}, sumando ${n1(cu.ca_pollo)} kilos de pollo y ${n1(cu.ca_cerdo)} de cerdo, el consumo de las tres carnes fue de ${n1(cu.ca_total)} kilos por habitante. ` +
    (cu.ca_pollo_mas ? `El pollo superó a la carne vacuna por primera vez en ${cu.ca_pollo_mas}. `
      : `La carne vacuna sigue arriba del pollo, pero la distancia pasó de ${n1(cu.ca_ini_vacuna - cu.ca_ini_pollo)} kilos en ${cu.ca_ini} a ${n1(cu.ca_vacuna - cu.ca_pollo)} en ${cu.ca_anio}. `) +
    `Entre enero y ${cu.carne_ytd_hasta}, cada habitante consumió carne vacuna a un ritmo de ${n1(cu.carne_ytd)} kilos por año${cu.carne_min_serie ? ", por debajo del promedio de cualquier año completo de la serie" : ""}. En ${cu.asado_hasta}, un kilo de asado costaba lo mismo que ${n1(cu.asado)} kilos de pollo en el Gran Buenos Aires. En ${cu.asado_ini_anio} equivalía a ${n1(cu.asado_ini)} kilos.`,
  // la cifra destacada ya dice los litros por habitante: el texto empieza por el total del país
  vino: `En ${cu.vino_anio} se vendieron ${n0(cu.vino_v)} millones de litros en todo el país, ${pct(Math.abs(cu.vino_caida))} ${cu.vino_caida < 0 ? "menos" : "más"} que en ${cu.vino_ini}. El ${pct(cu.vino_mza)} del vino vendido en el país en ${cu.vino_anio} salió de bodegas de Mendoza.` + enLoQueVa(R.ytd.vino, cu.vino_anio, "las ventas", "subieron", "bajaron"),
  // Mate y café (29 de diciembre de 2026). El orden que afirman estos textos lo controla cyb_resumen() en 02_procesar.py
  yerba: `En ${CY.anio}, por cada kilo de café se consumieron ${n1(CY.razon)} kilos de yerba: ${n1(CY.yerba_hab)} kilos por persona contra ${n1(CY.cafe_hab)}. ` +
    `El café por persona ${CY.cafe_p1 > CY.cafe_p0 ? "creció" : "no creció"} en veinte años: el promedio fue de ${n2(CY.cafe_p0)} kilos por año entre ${CY.p0_ini} y ${CY.p0_fin} y de ${n2(CY.cafe_p1)} entre ${CY.p1_ini} y ${CY.anio}.`,
  "origen-cafe-yerba": `De cada 100 kilos de hoja de yerba cosechados en ${CY.hoja_anio}, ${CY.misiones} salieron de Misiones y ${CY.corrientes} de Corrientes. El café llega de afuera: de cada 100 kilos importados en ${CY.anio}, ` +
    `${CY.cafe_pais[0][1]} vinieron de ${CY.cafe_pais[0][0]} y ${CY.cafe_pais[1][1]} de ${CY.cafe_pais[1][0]}.`,
  "yerba-exportacion": `En ${CY.anio} se exportaron ${n1(CY.exp)} millones de kilos de yerba, ${CY.exp_max_anio === CY.anio ? `el máximo desde ${CY.ini}` : `menos que los ${n1(CY.exp_max)} millones de ${CY.exp_max_anio}`} ` +
    `y ${pct(Math.abs(CY.exp_var))} ${CY.exp_var < 0 ? "menos" : "más"} que en ${CY.anio - 1}. De cada 100 kilos, ${CY.exp_top_pct} fueron a ${CY.exp_top}.`,
  "yerba-paises": `Por persona, en Uruguay: ${n1(CY.uy_hab)} kilos por año contra ${n1(CY.ar_hab)} en la Argentina. En total es al revés: ${n0(CY.ar_tot)} millones de kilos en la Argentina ` +
    `y ${n0(CY.uy_tot)} en Uruguay, porque la Argentina tiene unas ${CY.pob_veces} veces la población de Uruguay.`,
  // la cifra destacada ya dice la más alta: el texto sigue con la segunda y con dónde están las demás
  cumbres: `Le sigue ${nt.cu_2}, en ${nt.cu_2_prov}, con ${n0(nt.cu_2_v)} metros: ${n0(nt.cu_dif)} menos. ${nt.cu_prov_top_n} de las ${nt.cu_n} cumbres de la tabla del IGN están en ` +
    `${nt.cu_prov_top} y el resto, en otras ${nt.cu_provs - 1} provincias. Todas superan los ${n0(Math.floor(nt.cu_ult_v / 100) * 100)} metros: la más baja de la tabla, ${nt.cu_ult}, tiene ${n0(nt.cu_ult_v)}.`,
  // la cifra destacada ya dice el total y las provincias: el texto empieza por las dos con más glaciares
  glaciares: `${cu.gl_top} tiene ${n0(cu.gl_top_v)} glaciares inventariados ${yE(cu.gl_2)}, ${n0(cu.gl_2_v)}, según el Inventario Nacional de Glaciares. ` +
    `Entre las dos reúnen el ${pct((cu.gl_top_v + cu.gl_2_v) / cu.gl_total * 100)} de los glaciares inventariados del país. El dato cuenta glaciares, no su superficie: una provincia con muchos glaciares chicos puede tener menos hielo que otra con pocos glaciares grandes.`,
  // la Antártida (noviembre de 2026): capítulo de Naturaleza y ambiente. Tono neutro en los reclamos, como la historia de Tierra del Fuego: se describe cada norma, sin tomar posición
  "ant-mapa": `El Consejo de Administradores de Programas Antárticos Nacionales (COMNAP) lista ${ANT.n} instalaciones de ${ANT.paises} países: ${ANT.estaciones} estaciones y el resto entre campamentos, refugios, pistas, laboratorios y depósitos. ` +
    `Funcionan todo el año ${ANT.anual} y solo en verano, ${ANT.verano}. En la Península Antártica y las islas cercanas hay ${ANT.peninsula}, de ${ANT.peninsula_paises} países distintos: por eso esa zona tiene su propia vista en el mapa.`,
  "ant-bases": `La Argentina tiene ${ANT.arg} bases: ${ANT.arg_anual} funcionan todo el año y ${ANT.arg_verano}, solo en verano. ${ANT.anual_top === "Argentina" ? "Según COMNAP, ningún otro país tiene tantas abiertas todo el año. " : ""}` +
    `La más antigua es Orcadas, de ${ANT.bases_ini}, y la más nueva, Belgrano II, de ${ANT.bases_fin}. El Censo 2022 contó ${ANT.censo} personas en las bases permanentes: ${ANT.censo_mujeres} mujeres y ${ANT.censo_varones} varones. ` +
    `La capacidad máxima más alta es la de ${ANT.base_cap}: ${ANT.base_cap_v} personas en el momento de mayor actividad.`,
  "ant-paises": `${ANT.top} lista ${ANT.top_v} instalaciones, la Argentina ${ANT.arg} ${yE(ANT.tercero)} ${ANT.tercero_v}. Si se cuentan solo las que funcionan todo el año, ${ANT.anual_top === "Argentina" ? "la Argentina" : ANT.anual_top} es la primera, con ${ANT.anual_top_v}. ` +
    `En capacidad, ${ANT.cap_top} queda muy por encima: ${n0(ANT.cap_top_v)} personas, ${n0(ANT.cap_max_v)} de ellas en ${ANT.cap_max_base}.`,
  "ant-reclamos": `Reclaman sectores de la Antártida ${ANT.reclaman} países. La ley argentina incluye en la provincia de Tierra del Fuego el sector entre los meridianos 25 y 74 Oeste, al sur del paralelo 60. Esos ${ANT.arg_grados} grados de longitud están todos dentro del sector que reclama el Reino Unido, y ${ANT.arg_con_chile} también dentro del que reclama Chile. ` +
    `Entre los meridianos 90 y 150 Oeste no reclama ningún país. El Tratado Antártico no reconoce ni rechaza estos reclamos y no admite reclamos nuevos mientras esté en vigor. Según el Instituto Geográfico Nacional, el Sector Antártico Argentino mide ${n0(ANT.sector_km2)} km², el ${pct(ANT.sector_pct)} de la superficie del país contando ese sector y las islas. Hay ${ANT.sector_n} instalaciones de ${ANT.sector_paises} países dentro de esos meridianos.`,
  "ant-tratado": `Lo firmaron ${ANT.originales} países en 1959 y empezó a regir en ${ANT.tr_ini}. Hoy son ${ANT.partes}: ${ANT.consultivas} partes consultivas, las únicas que deciden en las reuniones del Tratado, y ${ANT.no_consultivas} que pueden asistir sin decidir. La Argentina y Chile están entre los firmantes originales. El último país en sumarse fue ${ANT.tr_ult}, en ${ANT.tr_ult_anio}. La Secretaría del Tratado funciona en Buenos Aires desde 2004.`,
  "ant-zonas": `Hay ${ANT.zaep} zonas antárticas especialmente protegidas, ${ANT.zaea} zonas especialmente administradas y ${ANT.smh} sitios y monumentos históricos. ${ANT.zaep_top} propuso más zonas protegidas, ${ANT.zaep_top_v}, y ${ANT.smh_top} más sitios históricos, ${ANT.smh_top_v}. ` +
    `La Argentina propuso ${ANT.arg_zaep} zonas protegidas y ${ANT.arg_smh} sitios históricos, entre ellos los observatorios de la isla Laurie, en Orcadas, y el mástil que dejó la Operación 90 en el Polo Sur. También participa en la zona administrada de la isla Decepción.`,
  "ant-temperatura": `Orcadas tiene la serie más larga de las bases argentinas, desde ${ANT.temp.orcadas.ini}: sus últimos diez años con dato estuvieron ${n1(ANT.temp.orcadas.dif)} °C por encima de los primeros diez. La diferencia es de ${n1(ANT.temp.esperanza.dif)} °C en Esperanza, desde ${ANT.temp.esperanza.ini}, ` +
    `y de ${n1(ANT.temp.marambio.dif)} °C en Marambio, desde ${ANT.temp.marambio.ini}. En Belgrano II, mucho más al sur y con menos años, es de ${n1(ANT.temp.belgrano_ii.dif)} °C.`,
  "ant-hielo": `En septiembre de ${ANT.hielo_fin}, cuando más hielo hay, el mar congelado alrededor de la Antártida cubría ${n2(ANT.hielo_sep)} millones de km², ${n2(ANT.hielo_sep_base - ANT.hielo_sep)} menos que el promedio de 1981 a 2010. El septiembre más bajo de la serie fue el de ${ANT.hielo_sep_min_anio}: ${n2(ANT.hielo_sep_min)} millones. ` +
    `En febrero, cuando menos hay, cubría ${n2(ANT.hielo_feb)} millones en ${ANT.hielo_fin}, y el más bajo fue el de ${ANT.hielo_feb_min_anio}: ${n2(ANT.hielo_feb_min)} millones.`,
  "ant-turismo": `En la temporada ${ANT.tu_fin} viajaron ${n0(ANT.tu)} personas con empresas de IAATO, la asociación de operadores de turismo antártico: ${n0(ANT.tu_desembarcan)} desembarcaron, ${n0(ANT.tu_crucero)} no bajaron del crucero y ${n0(ANT.tu_campo)} fueron al interior del continente. ` +
    `El máximo fue en ${ANT.tu_max_temp}, con ${n0(ANT.tu_max)}. En ${ANT.tu_ini} se contaban ${n0(ANT.tu_ini_v)}, y en la temporada de la pandemia, ${ANT.tu_pandemia}.`,
  "ant-presupuesto": `En ${ANT.gasto_anio}, la Nación gastó ${n1(ANT.gasto)} mil millones de pesos en programas antárticos, el ${ANT.gasto_pct.toLocaleString("es-AR")}% de todo su gasto. El ${pct(ANT.gasto_sosten_pct)} fue el Sostén Logístico Antártico del Estado Mayor Conjunto, que paga la campaña y las bases. ` +
    `En pesos de ${ANT.gasto_anio}, el máximo fue en ${ANT.gasto_max_anio}, con ${n1(ANT.gasto_max)} mil millones, cuando también se pagaba la reparación del rompehielos Almirante Irízar.`,
  // la cifra destacada ya dice el año más cálido: el texto empieza por el último año (si no es el más cálido)
  clima: (cu.cl_fin === cu.cl_max_anio ? "" : `En ${cu.cl_fin}, la temperatura media del país estuvo ${n2(Math.abs(cu.cl_ult))} °C ${cu.cl_ult < 0 ? "por debajo" : "por encima"} del promedio de 1991 a 2020. `) + `De los ${cu.cl_n_desde2000} años desde 2000, ${cu.cl_pos_desde2000} fueron más cálidos que el promedio de 1991 a 2020. El año más frío de la serie fue ${cu.cl_min_anio} (${grados(cu.cl_min)}).`,
  // la cifra destacada ya dice las emisiones por habitante del país: el texto empieza por las provincias. Corto, para que la aclaración de
  // dónde cuenta cada emisión entre sin "Ver más" (plan de mejora, R3): los sectores van en la evolución y en la nota
  emisiones: `Por habitante, las que más emitieron en ${GEI.anio} fueron ${GEI.top[0][0]} (${n1(GEI.top[0][1])} toneladas), ${GEI.top[1][0]} ` +
    `(${n1(GEI.top[1][1])}) ${yE(GEI.top[2][0])} (${n1(GEI.top[2][1])}). Cada emisión cuenta donde ocurre: el petróleo y el gas, donde se extraen, ` +
    `y la electricidad, donde se genera. La línea del país incluye el ${pct(GEI.sin_pct)} sin provincia asignada.`,
  // la cifra destacada ya dice el total desembarcado: el texto empieza por las especies principales
  pesca: `En ${pe.anio}, las especies más desembarcadas en los puertos del país fueron ${pe.top[0].toLowerCase()} (${n0(pe.top_t[0])} toneladas), ${pe.top[1].toLowerCase()} (${n0(pe.top_t[1])}) ${yE(pe.top[2].toLowerCase())} (${n0(pe.top_t[2])}). La primera representó el ${pct(pe.top_pct)} del total.`,
  // la cifra destacada ya dice la parte del sábalo: el texto da el total y las provincias, sin repetirla
  "pesca-rio": `En ${pe.rio_anio}, la pesca comercial en ríos y lagunas registró ${n0(pe.rio_total)} toneladas. Las capturas se concentraron en ${lista(pe.rio_provs)}, sobre todo en ${pe.rio_prov_top} (${pct(pe.rio_prov_top_pct)}). ` +
    `Solo cuentan las provincias que informan datos, y no entran la pesca deportiva ni la de subsistencia.`,
  // soja (tanda 3 del plan de mejora): la cifra destacada ya dice la superficie del país, el texto empieza por dónde se concentra.
  // Los textos de "Evolución" y de la provincia elegida los arma el dibujo
  soja: `En la campaña ${SJ.campania} se sembró soja en ${n0(SJ.n_dep)} departamentos de ${SJ.n_prov} provincias. ${SJ.top[0]}, ${SJ.top[1]} ${yE(SJ.top[2])} ` +
    `reunieron el ${pct(SJ.top3_pct)} de la superficie del país. El departamento con más soja fue ${SJ.dep}, en ${SJ.dep_prov}, con ${n0(SJ.dep_ha)} hectáreas, y los diez ` +
    `primeros sumaron el ${pct(SJ.dep10_pct)}.`,
  // dengue (plan de mejora, sección 10): el texto de las temporadas juntas. El de una temporada sola y el de la serie los arma DIB.dengue
  dengue: `Sumando las temporadas de la ${DG.prov_desde} a la ${DG.temp}, la tasa más alta fue la de ${DG.top}, con ${fDg(DG.top_v)} casos confirmados cada 100.000 ` +
    `habitantes, seguida por la de ${DG.top2}, con ${fDg(DG.top2_v)}. La más baja fue la de ${DG.low}, con ${fDg(DG.low_v)}. En todo el país se confirmaron ` +
    `${n0(DG.casos_juntas)} casos en esas temporadas` + (DG.max_pct_juntas != null ? `, el ${pct(DG.max_pct_juntas)} en la de ${DG.max_temp}, la de la epidemia más grande.` : "."),
  "dengue-serie": `En la temporada ${DG.temp} se confirmaron ${n0(DG.casos)} casos de dengue en el país, frente a ${n0(DG.casos_ant)} en la ${DG.temp_ant}. ` +
    `La epidemia más grande desde la temporada ${DG.ini} fue la de ${DG.max_temp}, con ${n0(DG.max_casos)} casos.`,
  // vacuna triple viral (plan de mejora, sección 10)
  vacunas: `En ${VC.anio}, ${VC.bajo95_1} de las 24 jurisdicciones vacunaron con la primera dosis a menos del 95% de los chicos de un año, la cobertura que ` +
    `recomienda la Organización Panamericana de la Salud para frenar el sarampión. Las más bajas fueron las de ${VC.low}, ${pct(VC.low_v)}, ${yE(VC.low_b)}, ` +
    `${pct(VC.low_b_v)}. En ${VC.ini} eran ${VC.bajo95_1_ini}.`,
  "vacunas-2": `La segunda dosis, que se da al entrar a la escuela, quedó debajo del 95% en ${VC.bajo95_2 === 24 ? "las 24 jurisdicciones" : `${VC.bajo95_2} de las 24 jurisdicciones`} ` +
    `en ${VC.anio}. La mitad de las jurisdicciones vacunó a menos del ${pct(VC.mediana2)} de los chicos de esa edad, y la cobertura más baja fue la de ${VC.low2}, ` +
    `${pct(VC.low2_v)}.`,
  "vacunas-serie": `La cobertura mediana de las 24 jurisdicciones en la primera dosis pasó de ${pct(VC.mediana1_ini)} en ${VC.ini} a ${pct(VC.mediana1_2019)} ` +
    `en 2019, antes de la pandemia, y a ${pct(VC.mediana1)} en ${VC.anio}. La de la segunda, de ${pct(VC.mediana2_2019)} en 2019 a ${pct(VC.mediana2)}.`,
  // la cifra destacada ya dice la esperanza de vida del país: el texto empieza por la de mujeres y varones
  esperanza: `En ${nv.ev_anio}, la esperanza de vida al nacer de las mujeres del país era de ${n1(nv.ev_m)} años y la de los varones, de ${n1(nv.ev_v)}. Con mujeres y varones juntos, por provincia iba de ${n1(nv.ev_top_v)} años en ${nv.ev_top} a ${n1(nv.ev_low_v)} en ${nv.ev_low}. El gráfico muestra al lado de cada provincia la esperanza de vida de las mujeres.`,
  exportaciones: `Por habitante, las exportaciones producidas en ${nv.ex_top} sumaron ${n0(nv.ex_top_v)} dólares${conVeces(nv.ex_top_v, nv.ex_pc_pais)} y las de ${nv.ex_low}, ${n0(nv.ex_low_v)}${conVeces(nv.ex_low_v, nv.ex_pc_pais)}. En total, el país exportó bienes por ${n0(nv.ex_total)} millones de dólares en ${nv.ex_anio}.` + (nv.ex_sem ? ` En el primer semestre de ${nv.ex_sem.anio}, con datos provisorios, las exportaciones sumaron ${n0(nv.ex_sem.total)} millones de dólares, ${pct(Math.abs(nv.ex_sem.var))} ${nv.ex_sem.var >= 0 ? "más" : "menos"} que en el primer semestre de ${nv.ex_sem.anio - 1}, y subieron en ${nv.ex_sem.suben} de las 24 jurisdicciones.` : "") +
    "",
  cobertura: textoCenso("sin_cobertura"),
  // la cifra destacada ya dice el valor más alto: el texto empieza por el más bajo
  // la cifra destacada es el país desde el 24 de noviembre de 2026 (antes era la provincia más alta): el texto da los dos extremos
  internet: `En el ${nv.in_trim}, el valor más alto fue el de ${nv.in_top}, con ${n1(nv.in_top_v)} accesos a internet fijo cada 100 hogares, y el más bajo, el de ${nv.in_low}, con ${n1(nv.in_low_v)}.` +
    (DIST["internet_fijo_provincias.accesos_100_hogares"]?.[nv.in_top]?.accion === "aclarar" ? ` ${DIST["internet_fijo_provincias.accesos_100_hogares"][nv.in_top].motivo}.` : "") +
    ` La velocidad media de bajada iba de ${n1(nv.ve_top_v)} megabits por segundo en ${nv.ve_top} a ${n1(nv.ve_low_v)} en ${nv.ve_low}.`,
  // la cifra destacada ya dice el valor del país cada 100 habitantes: el texto empieza por el total
  extranjeros: `El RENAPER registra ${n0(MG.renaper.personas)} personas nacidas en otro país con DNI argentino, un ${pct(MG.renaper.mas)} más que las que contó el Censo 2022. Los dos cuentan distinto: ` +
    `el RENAPER usa el domicilio que figura en cada DNI, que puede estar desactualizado, y el Censo cuenta a quienes viven en cada vivienda. ` +
    `${nv.xt_top} tiene la proporción más alta, ${n1(nv.xt_top_v)} cada 100 habitantes. Los países de nacimiento más frecuentes son ${lista(nv.xt_origen)}.`,
  "mapa-dep-titulo": `¿Cómo varía cada indicador de un departamento a otro?`,
  "mapa-dep": `Cada provincia se divide en departamentos, que en Buenos Aires se llaman partidos y en CABA, comunas: son ${n0(R.departamentos.n)} en todo el país. El mapa reúne datos de varias fuentes: los homicidios, los robos y las muertes viales del Sistema Nacional de Información Criminal (SNIC), la edad de la población según el Registro Nacional de las Personas (RENAPER), el lugar de nacimiento, las viviendas y los hogares según el Censo 2022 del INDEC, las escuelas según el padrón oficial de la Secretaría de Educación, el empleo y el salario privados según la Secretaría de Trabajo y el crecimiento de la población que el INDEC estima hasta ${R.departamentos.pob_fin}. Tocá una provincia para acercarte.`
};
enIngles("TX", TX);
document.querySelectorAll("[data-t]").forEach(el => { if (TX[el.dataset.t]) el.textContent = TX[el.dataset.t]; });
// Los textos de las partes de cada página (plan técnico, fase 5, 25 de noviembre de 2026): cada parte suma a TX los suyos y los escribe en
// su lugar, como la línea de arriba con los del núcleo. Solo los suyos: los demás ya están escritos
// los textos de los gráficos de cada parte (rótulos, cuadros, interpretaciones que cambian con la vista), en un objeto por parte: la
// parte en inglés reemplaza los mismos, sin copiar el dibujo (EN.textos en scripts/en/nucleo.js)
const TXP = {};
// una parte (o el núcleo) arma sus textos con textosDe: los guarda en TXP y, en inglés, su parte en inglés los reemplaza enseguida
// (EN.textos, en el momento "TXP:<nombre>"), antes de que se usen: sirve para el código que dibuja apenas corre (el mapa de la portada)
const textosDe = (nombre, es) => { TXP[nombre] = es; enIngles("TXP:" + nombre); return es; };
const textosParte = tx => {
  Object.assign(TX, tx);
  document.querySelectorAll("[data-t]").forEach(el => { if (tx[el.dataset.t]) el.textContent = tx[el.dataset.t]; });
};
const $t = k => document.querySelector(`[data-t="${k}"]`) || document.createElement("p");

/* ---------- provincias ---------- */
const PROV = T.empleo_provincias.map(d => [d.codigo_indec, d.territorio]).sort((a,b) => a[1].localeCompare(b[1],"es"));
const NOMBRES = Object.fromEntries(PROV);
/* Banderas provinciales (etapa 7): miniaturas de 72 x 48 (scripts/banderas.py) que se ven a 24 x 16, con el mismo recorte y el
   mismo borde para las 24. Van siempre al lado del nombre: para los lectores de pantalla son decorativas (texto alternativo vacío).
   Donde va "Todo el país" o el total nacional va la bandera argentina (desde octubre de 2026; antes quedaba el lugar vacío).
   Van en un elemento propio, nunca dentro de un texto que se reescribe entero (cambiarTexto o textContent lo borrarían). */
// "00" es la bandera nacional, para "Todo el país" y el total del país (octubre de 2026)
const bandera = (c, cls = "") => NOMBRES[c] || c === "00"
  ? `<img class="bandera${cls ? " " + cls : ""}" src="${RAIZ}datos/banderas/${c}.png" alt="" width="24" height="16" loading="lazy" decoding="async">`
  : `<span class="bandera vacia" aria-hidden="true"></span>`;
// código de una provincia por su nombre, como lo escriben otras fuentes (presidentes, gabinetes)
const COD_PROV = Object.fromEntries([...PROV.map(([c, n]) => [n, c]), ["Ciudad Autónoma de Buenos Aires", "02"], ["Ciudad de Buenos Aires", "02"]]);
// La provincia se puede compartir en el enlace (?prov=30) y se recuerda en este navegador
const leerProv = () => new URLSearchParams(location.search).get("prov") || new URLSearchParams(location.hash.split("?")[1] || "").get("prov") || document.body.dataset.prov || "";
// la página fija de cada provincia (D3)
const urlProv = c => SITIO.prov_pag[c] && enlaceIdioma(SITIO.prov_pag[c]);
let prov = "";
try { prov = leerProv() || localStorage.getItem("prov") || ""; } catch(_) { prov = leerProv(); }
if (!NOMBRES[prov]) prov = "";
// una provincia que llega en el enlace queda elegida también para las otras páginas
else if (leerProv() === prov) try { localStorage.setItem("prov", prov); } catch(_) {}
function elegir(c, desdeHistorial = false) {
  const antes = prov;
  prov = NOMBRES[c] ? c : "";
  desplegable.marcar();
  try { localStorage.setItem("prov", prov); } catch(_) {}
  if (!desdeHistorial && prov !== antes) {
    // en la página fija de una provincia, elegir otra es ir a la suya
    if (document.body.dataset.prov) { location.assign(prov ? urlProv(prov) : enlaceIdioma("provincia")); return; }
    const u = new URL(location.href);
    if (prov) u.searchParams.set("prov", prov); else u.searchParams.delete("prov");
    history.pushState({...history.state, prov}, "", u);
  }
  repintarProv();
}
// lo que, además de los gráficos y el perfil, depende de la provincia elegida (indicador, migas, "En cifras", destacados)
const alCambiarProv = [];
// cada entrada del historial recuerda su provincia: "atrás" y "adelante" la restituyen sin agregar entradas.
// Lo que se está mirando queda en su lugar: el navegador llevaría la página a la altura que tenía cuando se cambió la provincia
// (lo hace después de este aviso, por eso se corrige en el cuadro siguiente, antes de dibujarlo)
history.replaceState({...history.state, prov}, "");
addEventListener("popstate", ev => {
  const c = ev.state && "prov" in ev.state ? ev.state.prov : null;
  if (c === null || c === prov) return;
  const ref = document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest("article, .explicador, .pasos, .pie-sitio, section");
  const top0 = ref?.getBoundingClientRect().top;
  elegir(c, true);
  if (ref) requestAnimationFrame(() => { if (ref.isConnected) scrollBy({top: ref.getBoundingClientRect().top - top0, behavior: "instant"}); });
});

/* Desplegable propio: botón chico, panel con buscador y lista en dos columnas.
   Teclado: flechas para moverse, Enter para elegir, Escape para cerrar. */
const desplegable = (() => {
  const caja = document.getElementById("elige");
  if (!caja) return {marcar() {}};
  const btn = document.getElementById("elige-btn"), panel = document.getElementById("elige-panel");
  const buscar = document.getElementById("elige-buscar"), lista = document.getElementById("elige-lista"), vacio = document.getElementById("elige-vacio");
  const valor = document.getElementById("elige-valor");
  const sinTilde = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  lista.innerHTML = [["", tr("Todo el país")], ...PROV.map(([c, n]) => [c, IDIOMA === "en" ? EN.nom(n) : n])].map(([c, n], i) =>
    `<li role="option" id="op-${c || "pais"}" data-c="${c}" aria-selected="false"${i === 0 ? ' class="primera"' : ""}>${bandera(c || "00")}<span>${n}</span></li>`).join("");
  const items = [...lista.children];
  let activa = -1, cierre;
  const visibles = () => items.filter(li => !li.hidden);
  const activar = i => {
    const v = visibles(); if (!v.length) { buscar.removeAttribute("aria-activedescendant"); return; }
    activa = (i + v.length) % v.length;
    items.forEach(li => li.classList.remove("activa"));
    v[activa].classList.add("activa"); v[activa].scrollIntoView({block: "nearest"});
    buscar.setAttribute("aria-activedescendant", v[activa].id);
  };
  const abrir = () => {
    clearTimeout(cierre); panel.hidden = false; btn.setAttribute("aria-expanded", "true");
    requestAnimationFrame(() => panel.classList.add("abierto"));
    buscar.value = ""; filtrar(); buscar.focus();
    activar(Math.max(0, visibles().findIndex(li => li.dataset.c === prov)));
  };
  const cerrar = (volver) => {
    panel.classList.remove("abierto"); btn.setAttribute("aria-expanded", "false");
    cierre = setTimeout(() => { panel.hidden = true; }, 130);
    if (volver) btn.focus();
  };
  const filtrar = () => {
    const q = sinTilde(buscar.value.trim());
    items.forEach(li => { li.hidden = q !== "" && !sinTilde(li.textContent).includes(q); });
    vacio.hidden = visibles().length > 0; activar(0);
  };
  btn.addEventListener("click", () => btn.getAttribute("aria-expanded") === "true" ? cerrar(true) : abrir());
  buscar.addEventListener("input", filtrar);
  buscar.addEventListener("keydown", ev => {
    if (ev.key === "ArrowDown") { ev.preventDefault(); activar(activa + 1); }
    else if (ev.key === "ArrowUp") { ev.preventDefault(); activar(activa - 1); }
    else if (ev.key === "Enter") { ev.preventDefault(); const li = visibles()[activa]; if (li) { elegir(li.dataset.c); cerrar(true); } }
    else if (ev.key === "Escape") { ev.preventDefault(); cerrar(true); }
  });
  lista.addEventListener("click", ev => { const li = ev.target.closest("li"); if (li) { elegir(li.dataset.c); cerrar(true); } });
  document.addEventListener("pointerdown", ev => { if (!caja.contains(ev.target) && btn.getAttribute("aria-expanded") === "true") cerrar(false); });
  // con Tab fuera del selector, la lista se cierra y no queda tapando lo que recibe el foco
  caja.addEventListener("focusout", ev => { if (btn.getAttribute("aria-expanded") === "true" && !caja.contains(ev.relatedTarget)) cerrar(false); });
  const marcar = () => {
    // el botón cerrado, sin bandera (etapa 30): la de la provincia elegida ya está en la barra y en el título del perfil
    valor.textContent = NOMBRES[prov] ? (IDIOMA === "en" ? EN.nom(NOMBRES[prov]) : NOMBRES[prov]) : tr("Todo el país");
    items.forEach(li => li.setAttribute("aria-selected", li.dataset.c === prov));
  };
  marcar();
  return {marcar};
})();

/* ---------- utilidades de gráfico ---------- */
// nombre de un gráfico para lectores de pantalla (Fase 2, paso 6): la pregunta de su ficha o el título del gráfico, y dónde están los
// datos. Los dibujos que ponen su propio aria-label lo hacen después de lienzo() y lo reemplazan
function nombreGrafico(el) {
  const ficha = el.closest("article.ficha"), caja = ficha || el.closest(".nota-graf, .lab-pieza, .breve, section");
  const tit = (caja?.querySelector("h3, h2")?.textContent || "").trim();
  if (!tit) return tr("Gráfico");
  if (IDIOMA === "en") return EN.f.grafico(tit, ficha?.querySelector(".ver-tabla") ? "tabla" : el.closest(".nota-graf") ? "articulo" : el.closest(".breve") ? "breve" : "");
  return `Gráfico: ${tit}` + (ficha?.querySelector(".ver-tabla") ? ". Los datos están en «Ver tabla», debajo" : el.closest(".nota-graf") ? ". Los datos se descargan en CSV al final del artículo" :
    el.closest(".breve") ? ". Los datos están en su ficha" : "");
}
function lienzo(el, h, m) {
  el.innerHTML = ""; el.removeAttribute("aria-busy"); el.resaltar = null;
  const w = Math.max(300, el.clientWidth);
  const svg = d3.select(el).append("svg").attr("viewBox", `0 0 ${w} ${h}`).attr("role","img").attr("aria-label", nombreGrafico(el));
  return {svg, w, h, iw: w - m.l - m.r, ih: h - m.t - m.b, g: svg.append("g").attr("transform", `translate(${m.l},${m.t})`)};
}
function mostrarTip(el, html, x, y) {
  const r = el.getBoundingClientRect(), pr = document.body.getBoundingClientRect();
  tip.classList.remove("tip-cifra", "abajo"); tip.innerHTML = html; tip.classList.add("on");
  const tw = tip.offsetWidth;
  let left = r.left - pr.left + x - tw / 2;
  left = Math.max(8, Math.min(left, document.documentElement.clientWidth - tw - 8));
  tip.style.left = left + "px"; tip.style.top = (r.top - pr.top + y - tip.offsetHeight - 12) + "px";
}
const ocultarTip = () => tip.classList.remove("on");
// al salir de un elemento, el cuadro se oculta solo con el mouse (11 de octubre de 2026): con un toque, el navegador manda pointerleave
// apenas se levanta el dedo y el cuadro desaparecía. Con el dedo se cierra tocando afuera del gráfico (el pointerdown de abajo)
const ocultarSiMouse = ev => { if (ev.pointerType === "mouse") ocultarTip(); };
// texto blanco o tinta sobre un color calculado (las celdas de las matrices) o sobre un tramo de apiladasH: el que más contraste. De noche --ink pasa a
// ser clara, y encima de un color claro sigue haciendo falta la oscura: negra, así cualquier color de fondo da 4,5 a 1 con una de las dos
function tintaSobre(fondo) {
  const lum = c => { const v = [c.r, c.g, c.b].map(x => { x /= 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const l = lum(d3.rgb(fondo)), tinta = document.documentElement.dataset.tema === "noche" ? "#000" : css("--ink"), lt = lum(d3.rgb(tinta));
  return (1.05) / (l + .05) >= (l + .05) / (lt + .05) ? "#fff" : tinta;
}
document.addEventListener("pointerdown", ev => { if (!ev.target.closest?.(".grafico")) ocultarTip(); });

/* Animación de entrada: solo la primera vez que el gráfico aparece en pantalla, nunca con movimiento reducido */
const REDUCIR = matchMedia("(prefers-reduced-motion: reduce)").matches;
// la plantilla anota si la página llegó con una transición de vista desde otra página (evento pagereveal)
const LLEGADA = window.LLEGADA || {activa: false};
const EASE = d3.easePolyOut.exponent(4);
/* Movimiento de los gráficos: cada elemento tarda 300 ms y el escalonado entre el primero y el último suma como máximo 150 ms,
   así cada gráfico queda completo en menos de medio segundo. escalon() se usa en .delay(): d3 le pasa la lista de elementos. */
const DUR_G = 300;
const escalon = (d, i, nodos) => i * Math.min(30, 150 / Math.max(1, nodos.length - 1));
function trazar(path, dash) {
  const L = path.node().getTotalLength();
  path.attr("stroke-dasharray", `${L} ${L}`).attr("stroke-dashoffset", L)
    .transition().duration(DUR_G).ease(EASE).attr("stroke-dashoffset", 0)
    .on("end", function() { d3.select(this).attr("stroke-dasharray", dash || null).attr("stroke-dashoffset", null); });
}
/* Al cambiar de provincia, donde solo cambia el resaltado el color pasa de una provincia a la otra en 200 ms, sin redibujar:
   cada gráfico que resalta la provincia deja en su contenedor una función resaltar(). La transición lleva nombre propio
   para no cortar el dibujo de entrada si todavía está en marcha. */
const DUR_C = 200;
const pasar = sel => sel.transition("resalte").duration(DUR_C).ease(d3.easeCubicOut);
const claseProv = (d, base) => d.codigo_indec === prov ? "etq-fuerte" : base;
/* Barras redondeadas (octubre de 2026): las barras simples llevan las puntas redondeadas (4 px, o la mitad del grosor si es menor).
   Las apiladas se redondean enteras con un recorte (clipPath), así las uniones entre tramos quedan rectas. */
const RADIO_BARRA = 4, rBarra = h => Math.min(RADIO_BARRA, h / 2);
let nRecorte = 0;
const recorte = (svg, x, y, w, h, r) => {
  const id = `rb${++nRecorte}`;
  svg.append("defs").append("clipPath").attr("id", id).append("rect").attr("x", x).attr("y", y).attr("width", Math.max(0, w)).attr("height", Math.max(0, h)).attr("rx", r);
  return `url(#${id})`;
};
// rótulos y marcas que acompañan al dibujo: aparecen a mitad del trazo, nunca después del tope
const aparecer = (sel, delay = 0) => sel.attr("opacity", 0).transition().delay(Math.min(delay, 150)).duration(DUR_G).ease(d3.easeCubicOut).attr("opacity", 1);

// marcas de un eje logarítmico: las potencias de diez, y si no llegan a tres, también el 2 y el 5 de cada una. Con más de seis, salteadas
function marcasLog([a, b]) {
  const todas = [];
  for (let e = Math.floor(Math.log10(a)); e <= Math.ceil(Math.log10(b)); e++)
    [1, 2, 5].forEach(m => { const v = +(m * 10 ** e).toPrecision(12); if (v >= a && v <= b) todas.push({v, m}); });
  const pot = todas.filter(t => t.m === 1), usar = pot.length >= 3 ? pot : todas, paso = Math.ceil(usar.length / 6);
  return usar.filter((_, i) => (usar.length - 1 - i) % paso === 0).map(t => t.v);
}
// años del eje de una serie anual: si quedan a menos de 40 píxeles uno de otro (en el celular, 2012 a 2024 de a dos se pisaban), uno cada dos o más
const marcasAnio = (tv, iw) => { const k = Math.ceil(40 / (iw / Math.max(1, tv.length - 1))); return k > 1 ? tv.filter((_, i) => i % k === 0) : tv; };
function lineas(el, cfg) {
  const angosto = el.clientWidth < 520;
  // con cfg.entero (30 de diciembre de 2026, pedido del autor), el nombre corto de cada línea va solo en el celular: en la computadora va entero, con ese margen
  const C = lienzo(el, cfg.h ? (angosto ? cfg.h - 20 : cfg.h) : (angosto ? 300 : 340), {t:14, r: angosto ? 92 : cfg.entero || 128, b:30, l:44});
  const {g, iw, ih} = C, data = cfg.data;
  const lec = d3.select(el).insert("p", "svg").attr("class", "lectura-serie").attr("aria-hidden", "true");
  const x = d3.scaleLinear().domain(d3.extent(data, d => d[cfg.x])).range([0, iw]);
  const vals = [...cfg.series.map(s => s.k), ...(cfg.banda ? [cfg.banda.hi] : [])].flatMap(k => data.map(d => d[k])).filter(v => v != null);
  // con cfg.log (etapa 41, series en pesos de muchos años), escala logarítmica: una misma pendiente es un mismo ritmo de crecimiento
  const y = cfg.log ? d3.scaleLog().domain([d3.min(vals) / 1.2, d3.max(vals) * 1.2]).range([ih, 0])
    : d3.scaleLinear().domain([cfg.conNegativos ? Math.min(0, d3.min(vals) * 1.06) : cfg.y0 ?? 0, cfg.y1 ?? d3.max(vals) * 1.06]).nice().range([ih, 0]);
  const marcas5 = ax => cfg.log ? ax.tickValues(marcasLog(y.domain())) : ax.ticks(5);
  g.append("g").attr("class","grilla").call(marcas5(d3.axisLeft(y)).tickSize(-iw).tickFormat("")).call(a => a.select(".domain").remove());
  g.append("g").attr("class","eje").call(marcas5(d3.axisLeft(y)).tickFormat(cfg.yf || n0).tickSize(0).tickPadding(8)).call(a => a.select(".domain").remove());
  // en las series mensuales, un año en cada marca (en el celular, uno cada dos), y si son muchos años, uno cada dos o cada cuatro (etapa 25:
  // el EMAE desde 2004 amontonaba 23 años). En el celular, además, los que entran a 31 píxeles cada uno (los empleadores desde 1996, 27 de diciembre de 2026)
  const anios = d3.range(Math.ceil(x.domain()[0]), Math.floor(x.domain()[1]) + 1);
  const paso = angosto ? Math.max(2, Math.ceil(anios.length / Math.min(6, Math.floor(iw / 31)))) : Math.max(1, Math.ceil(anios.length / 12));
  g.append("g").attr("class","eje").attr("transform",`translate(0,${ih})`).call(cfg.mensual
    ? d3.axisBottom(x).tickValues(anios.filter(v => v % paso === 0)).tickFormat(d3.format("d")).tickSizeOuter(0)
    : d3.axisBottom(x).tickValues(marcasAnio(x.ticks(angosto ? 4 : 7), iw)).tickFormat(d3.format("d")).tickSizeOuter(0));
  if (cfg.ref != null && !cfg.log) {
    g.append("line").attr("x1",0).attr("x2",iw).attr("y1",y(cfg.ref)).attr("y2",y(cfg.ref)).attr("stroke",css("--faint")).attr("stroke-width",1).attr("stroke-dasharray", cfg.refLab ? "4 4" : null);
    if (cfg.refLab) g.append("text").attr("x", 6).attr("y", y(cfg.ref) + 16).attr("class","etq-suave").text(angosto && cfg.refLabCorto ? cfg.refLabCorto : cfg.refLab);
  }
  // con cfg.eventos (etapa 42, los cambios de gobierno en la confianza en el gobierno), una línea punteada en cada fecha con su nombre arriba,
  // en filas alternadas (dos, y tres en el celular) para que los nombres cercanos no se pisen
  (cfg.eventos || []).filter(e => x(e.x) > 0 && x(e.x) <= iw).forEach((e, i) => {
    g.append("line").attr("x1", x(e.x)).attr("x2", x(e.x)).attr("y1", 0).attr("y2", ih).attr("stroke", css("--faint")).attr("stroke-dasharray", "3 3");
    g.append("text").attr("x", x(e.x) + 4).attr("y", 10 + (i % (angosto ? 3 : 2)) * 15).attr("class", "etq-suave").text(angosto && e.corto ? e.corto : e.lab);
  });
  if (cfg.banda) {
    const bd = data.filter(d => d[cfg.banda.lo] != null && d[cfg.banda.hi] != null);
    const ar = g.append("path").datum(bd).attr("fill", cfg.banda.c || css("--celeste-suave")).attr("opacity", .85)
      .attr("d", d3.area().x(d => x(d[cfg.x])).y0(d => y(d[cfg.banda.lo])).y1(d => y(d[cfg.banda.hi])).curve(d3.curveMonotoneX));
    if (cfg.anim) aparecer(ar, 150);
  }
  const etiquetas = [], fin = g.append("g");
  cfg.series.forEach(s => {
    // con cfg.huecos, un período sin dato corta la línea (SUBE: meses que la fuente no publica). Sin eso, la línea lo saltea
    const serie = data.filter(d => d[s.k] != null);
    const trazo = g.append("path").datum(cfg.huecos ? data : serie).attr("fill","none").attr("stroke", s.c).attr("stroke-width", s.w || 2.4)
      .attr("stroke-linejoin","round").attr("stroke-linecap","round").attr("stroke-dasharray", s.dash || null)
      .attr("d", d3.line().defined(d => d[s.k] != null).x(d => x(d[cfg.x])).y(d => y(d[s.k])).curve(cfg.escalones ? d3.curveStepAfter : d3.curveMonotoneX));
    if (cfg.anim) trazar(trazo, s.dash);
    const u = serie[serie.length - 1];
    fin.append("circle").attr("cx", x(u[cfg.x])).attr("cy", y(u[s.k])).attr("r", 3.5).attr("fill", s.c);
    etiquetas.push({y: y(u[s.k]), s, v: u[s.k]});
  });
  fin.raise();
  // etiquetas directas sin solaparse
  etiquetas.sort((a,b) => a.y - b.y);
  for (let i = 1; i < etiquetas.length; i++) if (etiquetas[i].y - etiquetas[i-1].y < 32) etiquetas[i].y = etiquetas[i-1].y + 32;
  // el nombre va en el color de su línea, o en s.ct si ese color no llega a 4,5 a 1 sobre el blanco (como en areasApiladas)
  etiquetas.forEach(l => {
    const t = fin.append("text").attr("x", iw + 10).attr("y", l.y - 4).attr("class","etq-fuerte").style("fill", l.s.ct ? css(l.s.ct) : l.s.c);
    t.append("tspan").text(cfg.entero && !angosto ? l.s.lab : l.s.corto || l.s.lab);
    t.append("tspan").attr("x", iw + 10).attr("dy", 15).attr("class","etq-suave").text((cfg.vf || n0)(l.v));
  });
  if (cfg.anim) aparecer(fin, 800);
  // Lectura por punto en una línea fija arriba del gráfico (idea de USAFacts): muestra el último dato y, al pasar el mouse
  // o deslizar el dedo, el período elegido. El dedo no tapa el valor. Deslizar en vertical sigue moviendo la página.
  const vf = cfg.vf || n0;
  const leer = d => `<b>${cfg.xl ? cfg.xl(d) : d[cfg.x]}</b>` +
    cfg.series.filter(s => d[s.k] != null).map(s => `<span><i style="background:${s.c}"></i>${s.lab} ${vf(d[s.k])}</span>`).join("") +
    (cfg.series.some(s => d[s.k] != null) ? "" : "<span>sin dato en la fuente</span>") +
    (cfg.banda && d[cfg.banda.lo] != null ? `<span><i style="background:${cfg.banda.c || css("--celeste-suave")}"></i>${cfg.banda.lab} ${vf(d[cfg.banda.lo])}${tr(" a ")}${vf(d[cfg.banda.hi])}</span>` : "");
  const ult = [...data].reverse().find(d => cfg.series.some(s => d[s.k] != null));
  lec.html(ult ? leer(ult) : "");
  const regla = g.append("line").attr("y1",0).attr("y2",ih).attr("stroke",css("--faint")).attr("opacity",0);
  const marcas = g.append("g").attr("opacity", 0);
  const puntos = marcas.selectAll("circle").data(cfg.series).join("circle").attr("r", 4.5).attr("fill", s => s.c).attr("stroke", tono("#fff", "fondo")).attr("stroke-width", 2);
  const leerEn = ev => {
    const [mx] = d3.pointer(ev); const xv = x.invert(mx);
    const d = d3.least(data, r => Math.abs(r[cfg.x] - xv)); if (!d) return;
    const a = x(d[cfg.x]);
    regla.attr("x1", a).attr("x2", a).attr("opacity", 1);
    marcas.attr("opacity", 1);
    puntos.attr("cx", a).attr("cy", s => d[s.k] != null ? y(d[s.k]) : 0).attr("opacity", s => d[s.k] != null ? 1 : 0);
    lec.html(leer(d));
  };
  C.svg.style("touch-action", "pan-y");
  g.append("rect").attr("width",iw).attr("height",ih).attr("fill","transparent")
    .on("pointerdown", leerEn).on("pointermove", leerEn)
    .on("pointerleave", ev => {
      if (ev.pointerType !== "mouse") return;
      regla.attr("opacity",0); marcas.attr("opacity",0); lec.html(ult ? leer(ult) : "");
    });
}

/* Áreas apiladas por mes (etapa 18): la producción de petróleo y de gas por tipo de recurso o por cuenca. La misma grilla, los mismos
   ejes y la misma lectura que las líneas: arriba del gráfico, el último mes y, al pasar el mouse o deslizar el dedo, el mes elegido
   con cada parte y el total. Cada capa lleva su nombre a la derecha, a la altura de su último tramo, si tiene lugar. */
function areasApiladas(el, cfg) {
  const angosto = el.clientWidth < 520;
  const C = lienzo(el, angosto ? 300 : 340, {t:14, r: angosto ? 96 : 132, b:30, l:44});
  const {g, iw, ih} = C, data = cfg.data, series = cfg.series, vf = cfg.vf || n0;
  const lec = d3.select(el).insert("p", "svg").attr("class", "lectura-serie").attr("aria-hidden", "true");
  const pila = d3.stack().keys(series.map(s => s.k)).value((d, k) => Math.max(0, d[k] || 0))(data);
  const x = d3.scaleLinear().domain(d3.extent(data, d => d[cfg.x])).range([0, iw]);
  const y = d3.scaleLinear().domain([0, d3.max(pila[pila.length - 1], d => d[1]) * 1.06]).nice().range([ih, 0]);
  g.append("g").attr("class","grilla").call(d3.axisLeft(y).ticks(5).tickSize(-iw).tickFormat("")).call(a => a.select(".domain").remove());
  g.append("g").attr("class","eje").call(d3.axisLeft(y).ticks(5).tickFormat(cfg.yf || n0).tickSize(0).tickPadding(8)).call(a => a.select(".domain").remove());
  const anios = d3.range(Math.ceil(x.domain()[0]), Math.floor(x.domain()[1]) + 1);
  const paso = Math.ceil(anios.length / (angosto ? 5 : 10));
  g.append("g").attr("class","eje").attr("transform",`translate(0,${ih})`)
    .call(d3.axisBottom(x).tickValues(anios.filter(v => (v - anios[0]) % paso === 0)).tickFormat(d3.format("d")).tickSizeOuter(0));
  const area = d3.area().x(d => x(d.data[cfg.x])).y0(d => y(d[0])).y1(d => y(d[1])).curve(d3.curveMonotoneX);
  const capas = g.append("g");
  capas.selectAll("path").data(pila).join("path").attr("fill", (s, i) => series[i].c).attr("d", area);
  // el borde de arriba de la pila, para leer el total
  const tope = g.append("path").datum(data).attr("fill", "none").attr("stroke", css("--ink")).attr("stroke-width", 1.2).attr("stroke-opacity", .55)
    .attr("d", d3.line().x(d => x(d[cfg.x])).y(d => y(d3.sum(series, s => Math.max(0, d[s.k] || 0)))).curve(d3.curveMonotoneX));
  if (cfg.anim) {
    // el dibujo entra de izquierda a derecha, como el trazo de las líneas
    const id = `ap${++nRecorte}`, r = C.svg.append("defs").append("clipPath").attr("id", id).append("rect").attr("x", -2).attr("y", -20).attr("height", ih + 40).attr("width", 0);
    capas.attr("clip-path", `url(#${id})`); tope.attr("clip-path", `url(#${id})`);
    r.transition().duration(DUR_G).ease(EASE).attr("width", iw + 4).on("end", () => { capas.attr("clip-path", null); tope.attr("clip-path", null); });
  }
  // con cfg.eventos, como en las líneas: una línea punteada en cada fecha con su nombre arriba (el cambio de la CIE-9 a la CIE-10 en las causas
  // de muerte, 7 de diciembre de 2026)
  (cfg.eventos || []).filter(e => x(e.x) > 0 && x(e.x) <= iw).forEach((e, i) => {
    g.append("line").attr("x1", x(e.x)).attr("x2", x(e.x)).attr("y1", 0).attr("y2", ih).attr("stroke", css("--ink")).attr("stroke-opacity", .6).attr("stroke-dasharray", "3 3");
    g.append("text").attr("x", x(e.x) + 4).attr("y", 10 + (i % (angosto ? 3 : 2)) * 15).attr("class", "etq-suave").text(angosto && e.corto ? e.corto : e.lab);
  });
  // nombres a la derecha, a la mitad del último tramo de cada capa, sin pisarse
  const ult = pila.map((s, i) => ({s: series[i], y0: s[s.length - 1][0], y1: s[s.length - 1][1]})).filter(o => y(o.y0) - y(o.y1) > 9);
  const etq = ult.map(o => ({o, y: (y(o.y0) + y(o.y1)) / 2})).sort((a, b) => b.y - a.y);
  for (let i = 1; i < etq.length; i++) if (etq[i - 1].y - etq[i].y < 15) etq[i].y = etq[i - 1].y - 15;
  const fin = g.append("g");
  etq.forEach(e => fin.append("text").attr("x", iw + 8).attr("y", e.y).attr("dy", ".35em").attr("class", "etq-fuerte").style("fill", e.o.s.ct ? css(e.o.s.ct) : e.o.s.c === tono("#A9CBEA") ? css("--celeste-fuerte") : e.o.s.c).text(angosto && e.o.s.corto ? e.o.s.corto : e.o.s.lab));
  if (cfg.anim) aparecer(fin, 150);
  const total = d => d3.sum(series, s => d[s.k] || 0);
  const leer = d => `<b>${cfg.xl ? cfg.xl(d) : d[cfg.x]}</b><span>Total ${vf(total(d))}${cfg.unidad ? " " + cfg.unidad : ""}</span>` +
    [...series].reverse().map(s => `<span><i style="background:${s.c}"></i>${s.lab} ${vf(d[s.k] || 0)}</span>`).join("");
  const u = data[data.length - 1];
  lec.html(leer(u));
  const regla = g.append("line").attr("y1", 0).attr("y2", ih).attr("stroke", css("--ink")).attr("stroke-opacity", .5).attr("opacity", 0);
  const leerEn = ev => {
    const [mx] = d3.pointer(ev), xv = x.invert(mx), d = d3.least(data, r => Math.abs(r[cfg.x] - xv)); if (!d) return;
    regla.attr("x1", x(d[cfg.x])).attr("x2", x(d[cfg.x])).attr("opacity", 1); lec.html(leer(d));
  };
  C.svg.style("touch-action", "pan-y");
  g.append("rect").attr("width", iw).attr("height", ih).attr("fill", "transparent").on("pointerdown", leerEn).on("pointermove", leerEn)
    .on("pointerleave", ev => { if (ev.pointerType !== "mouse") return; regla.attr("opacity", 0); lec.html(leer(u)); });
}

// un nombre que se saldría de la tarjeta se corta con puntos suspensivos y el nombre completo queda al pasar el mouse
// (antes lo cortaba el borde de la pantalla, sobre todo en el celular). Puede ocupar el margen de la tarjeta, como siempre
function recortarEtq(nodo, max) {
  if (!(nodo.getComputedTextLength() > max)) return;
  const completo = nodo.textContent;
  let t = completo;
  while (t.length > 1 && nodo.getComputedTextLength() > max) { t = t.slice(0, -1).trimEnd(); nodo.textContent = t + "…"; }
  d3.select(nodo).append("title").text(completo);
}

// lugar de más a la izquierda del gráfico: el margen de la tarjeta (en las fichas horizontales, lo mismo hacia el texto)
const margenIzq = el => { const t = el.closest(".ficha"), s = el.querySelector("svg"); if (!t || !s) return 0;
  const borde = s.getBoundingClientRect().left - t.getBoundingClientRect().left - 4;
  return Math.max(0, Math.min(borde, parseFloat(getComputedStyle(t).paddingLeft) || 0)); };

// en inglés, los nombres de los lugares de una tabla en inglés (CABA es Buenos Aires City), para las barras, las pesas y la dispersión
const enNombres = data => IDIOMA === "en" ? data.map(d => d.territorio == null ? d : {...d, territorio: EN.nom(d.territorio)}) : data;
function barrasH(el, cfg) {
  // de mayor a menor, salvo que el orden importe (cfg.sinOrden, la cascada de las reservas netas)
  // en inglés, los nombres de los lugares en inglés (CABA es Buenos Aires City): los ven el gráfico, el cuadro y las anotaciones
  const dat0 = enNombres(cfg.data);
  const data = cfg.sinOrden ? [...dat0] : [...dat0].sort((a,b) => d3.descending(a[cfg.k], b[cfg.k]));
  const angosto = el.clientWidth < 520, fila = angosto ? 20 : 24;
  const izq = angosto ? (cfg.lAngosto || 118) : (cfg.l || 150);
  const C = lienzo(el, data.length * fila + 34 + (cfg.ref2 != null ? 14 : 0), {t:24, r:54, b:10, l: izq});
  const {g, iw} = C;
  const ext = d3.extent(data, d => d[cfg.k]);
  const x = d3.scaleLinear().domain([Math.min(0, ext[0]), Math.max(0, ext[1])]).nice().range([0, iw]);
  const y = d3.scaleBand().domain(data.map(d => d.codigo_indec)).range([0, data.length * fila]).padding(.28);
  g.append("g").attr("class","eje").call(d3.axisTop(x).ticks(angosto ? (cfg.ntAngosto || 2) : (cfg.nt || 5)).tickFormat(cfg.af || n0).tickSize(0).tickPadding(6)).call(a => a.select(".domain").remove());
  if (x.domain()[0] < 0) g.append("line").attr("x1",x(0)).attr("x2",x(0)).attr("y1",0).attr("y2",data.length*fila).attr("stroke",css("--faint"));
  const filas = g.selectAll("g.f").data(data).join("g").attr("class","f").attr("transform", d => `translate(0,${y(d.codigo_indec)})`);
  // lo que depende de la provincia elegida: se usa al dibujar y otra vez en resaltar(). Con cfg.marcar (un Set de códigos) se
  // resaltan esas provincias y el gráfico no sigue a la provincia elegida del sitio (diagnóstico educativo)
  const marca = cfg.marcar ? (d => cfg.marcar.has(d.codigo_indec)) : (d => d.codigo_indec === prov);
  const hayMarca = cfg.marcar ? cfg.marcar.size > 0 : !!prov;
  const claseProv = (d, base) => marca(d) ? "etq-fuerte" : base;
  // cfg.mejor ("sube" o "baja", etapa 16): verde si el cambio es bueno y rojo si es malo. Cuando el color dice algo (cfg.mejor o
  // cfg.color), la provincia elegida se distingue solo por la opacidad de las demás y su nombre en negrita, sin pisar el color
  const bueno = d => cfg.mejor === "baja" ? d[cfg.k] < 0 : d[cfg.k] > 0;
  const colorCambio = (d, t) => d[cfg.k] === 0 ? css("--faint") : css(bueno(d) ? (t ? "--bueno-texto" : "--bueno") : (t ? "--malo-texto" : "--malo"));
  const relleno = d => cfg.mejor ? colorCambio(d) : cfg.color ? cfg.color(d) : marca(d) ? css("--celeste-fuerte") : CELESTE_TENUE();
  const opac = d => hayMarca && !marca(d) ? ATENUADO(.55) : 1;
  const barras = filas.append("rect").attr("x", d => x(Math.min(0, d[cfg.k]))).attr("height", y.bandwidth()).attr("rx", rBarra(y.bandwidth()))
    .attr("width", d => Math.abs(x(d[cfg.k]) - x(0))).attr("fill", relleno).attr("opacity", opac);
  // el nombre se vuelve a poner (y a cortar si no entra) también al cambiar de provincia, porque en negrita ocupa más
  const ponerNombre = function(d) { this.textContent = angosto && cfg.corto ? cfg.corto(d) : angosto && IDIOMA === "en" ? EN.corto(d.territorio) : d.territorio; recortarEtq(this, izq - 10 + margenIzq(el)); };
  const nombres = filas.append("text").attr("x", -10).attr("y", y.bandwidth()/2).attr("dy",".35em").attr("text-anchor","end")
    .attr("class", d => claseProv(d, "etq")).each(ponerNombre);
  const valores = filas.append("text").attr("x", d => d[cfg.k] < 0 ? x(0) + 6 : x(d[cfg.k]) + 6).attr("y", y.bandwidth()/2).attr("dy",".35em")
    .attr("class", d => claseProv(d, "etq-suave")).text(d => (cfg.vf || n1)(d[cfg.k]));
  if (cfg.mejor) valores.style("fill", d => colorCambio(d, true));
  // cfg.anota (etapa 34, prueba en tres fichas, pedido del autor: "una anotación por gráfico, junto al dato"): una nota corta pegada
  // a la barra, calculada de los datos: la jurisdicción más alta y, con una provincia elegida, la tuya con su puesto. Va después del
  // valor si entra, si no adentro de la barra, y si tampoco, con un texto más corto o nada. Se rehace al cambiar de provincia
  const notas = g.append("g").attr("class", "anotas").attr("pointer-events", "none");
  const anotar = () => {
    notas.selectAll("*").remove();
    if (!cfg.anota) return;
    const borde = C.w - izq - 4;
    const poner = (d, textos) => {
      const yy = y(d.codigo_indec) + y.bandwidth() / 2, fin = x(Math.max(0, d[cfg.k])), largo = fin - x(0);
      const vw = valores.filter(v => v === d).node().getComputedTextLength();
      for (const tx of textos) {
        const t = notas.append("text").attr("class", "anota").attr("y", yy).attr("dy", ".35em").text(tx), w = t.node().getComputedTextLength();
        if (fin + 6 + vw + 10 + w <= borde) return t.attr("x", fin + 6 + vw + 10);
        // adentro, con un borde del color que se ve de la barra, así la línea del país no cruza las letras
        if (largo >= w + 16) return t.attr("x", fin - 8).attr("text-anchor", "end").attr("class", "anota adentro" + (marca(d) && !cfg.mejor && !cfg.color ? " sobre-fuerte" : ""))
          .style("stroke", d3.interpolateRgb(css("--bg"), relleno(d))(opac(d)));
        t.remove();
      }
    };
    const alta = data[0], mia = hayMarca && !cfg.marcar ? data.find(marca) : null, n = data.length;
    // si no entra todo, queda lo que la barra no dice: tu provincia ya se ve resaltada, la más alta o el puesto no
    if (mia === alta) return poner(alta, [tr("tu provincia, la más alta"), tr("la más alta")]);
    poner(alta, [tr("la más alta")]);
    if (mia) { const i = data.indexOf(mia) + 1; poner(mia, IDIOMA === "en" ? EN.f.puesto(i, n) : [`tu provincia, puesto ${i} de ${n}`, `puesto ${i} de ${n}`, `${i}.º de ${n}`]); }
  };
  anotar();
  // si los datos mismos cambian con la provincia (los nombres más frecuentes), se redibuja
  if (cfg.marcar) el.resaltar = () => {};
  else if (!cfg.cambiaConProv) el.resaltar = () => {
    pasar(barras).attr("fill", relleno).attr("opacity", opac);
    nombres.attr("class", d => claseProv(d, "etq")).each(ponerNombre); valores.attr("class", d => claseProv(d, "etq-suave"));
    anotar();
  };
  if (cfg.anim) {
    barras.attr("x", x(0)).attr("width", 0).transition().delay(escalon).duration(DUR_G).ease(EASE)
      .attr("x", d => x(Math.min(0, d[cfg.k]))).attr("width", d => Math.abs(x(d[cfg.k]) - x(0)));
    valores.attr("opacity", 0).transition().delay(escalon).duration(DUR_G).attr("opacity", 1);
    aparecer(notas, 150);
  }
  // el cuadro (etapa 16): los valores absolutos de cfg.tip, o el valor de la fila, y siempre que haya dato del país una fila "País"
  // (cfg.ref es la línea del país en el gráfico, cfg.pais el valor sin línea). Con cfg.dif = "puntos", también la diferencia en puntos.
  // Sin cuadro en el gráfico de suicidios (cfg.sinTip)
  const vf = cfg.vf || n1, pais = cfg.ref ?? cfg.pais, r1v = v => +(+v).toFixed(1);
  const filaPais = d => pais == null ? "" : `<br><span class="tip-pais">${cfg.paisLab || tr("País")}: ${vf(pais)}` + (cfg.dif === "puntos" && r1v(d[cfg.k]) !== r1v(pais)
    ? (IDIOMA === "en" ? EN.f.puntos(n1(Math.abs(r1v(d[cfg.k]) - r1v(pais))), r1v(d[cfg.k]) > r1v(pais)) : `, ${n1(Math.abs(r1v(d[cfg.k]) - r1v(pais)))} puntos ${r1v(d[cfg.k]) > r1v(pais) ? "más" : "menos"}`) : "") + "</span>";
  const tipFila = cfg.sinTip ? null : cfg.tip ? (d => cfg.tip(d) + filaPais(d)) : pais != null ? (d => `<b>${d.territorio}</b><br>${vf(d[cfg.k])}` + filaPais(d)) : null;
  if (tipFila) {
    // toda la fila responde, no solo la barra, y el cuadro muestra los valores absolutos que la barra no dice
    filas.insert("rect", ":first-child").attr("x", -izq).attr("width", iw + izq + 54).attr("height", y.bandwidth()).attr("fill", "transparent");
    filas.on("pointerenter", (ev, d) => mostrarTip(el, tipFila(d), izq + x(Math.max(0, d[cfg.k])), 24 + y(d.codigo_indec)))
      .on("pointerleave", ocultarSiMouse);
  }
  // las líneas de referencia van detrás de las filas (11 de octubre de 2026): cruzaban los valores de las provincias cercanas al promedio.
  // Se ven entre una barra y la siguiente, y los valores llevan un borde del color del fondo (.f text en datina.css)
  if (cfg.ref != null) {
    g.append("line").attr("x1",x(cfg.ref)).attr("x2",x(cfg.ref)).attr("y1",-4).attr("y2",data.length*fila).attr("stroke",css("--ink")).attr("stroke-dasharray","3 3").lower();
    const rl = g.append("text").attr("x", x(cfg.ref) + 5).attr("y", data.length*fila + 4).attr("class","etq-suave").text(cfg.refLab);
    // si el rótulo no entra a la derecha de la línea (la línea cerca del final, en el celular), va a su izquierda
    if (rl.node().getComputedTextLength?.() > iw + 50 - x(cfg.ref)) rl.attr("x", x(cfg.ref) - 5).attr("text-anchor", "end");
  }
  if (cfg.ref2 != null) {
    g.append("line").attr("x1",x(cfg.ref2)).attr("x2",x(cfg.ref2)).attr("y1",-4).attr("y2",data.length*fila).attr("stroke",css("--ocde")).attr("stroke-dasharray","4 3").attr("stroke-width",2).lower();
    const der = cfg.ref == null || cfg.ref2 >= cfg.ref;
    g.append("text").attr("x", x(cfg.ref2) + (der ? 5 : -5)).attr("y", data.length*fila + 18).attr("text-anchor", der ? "start" : "end")
      .attr("class","etq-fuerte").attr("fill",css("--ocde")).text(cfg.ref2Lab);
  }
  // las anotaciones van por encima de las líneas de referencia
  notas.raise();
}

function pesas(el, cfg) {
  // Dos momentos por provincia: círculo claro = a (antes), círculo lleno = b (después)
  const {a, b, la, lb} = cfg, vf = cfg.vf || pct;
  const data = [...enNombres(cfg.data)].sort((p,q) => d3.descending(p[b], q[b]));
  const angosto = el.clientWidth < 520, fila = angosto ? 20 : 24;
  const C = lienzo(el, data.length * fila + 34 + (cfg.ref != null ? 12 : 0), {t:24, r:44, b:10, l: angosto ? 118 : 150});
  const {g, iw} = C;
  const x = d3.scaleLinear().domain([cfg.x0 ?? 0, d3.max(data, d => Math.max(d[a], d[b])) * 1.02]).nice().range([0, iw]);
  const y = d3.scaleBand().domain(data.map(d => d.codigo_indec)).range([0, data.length*fila]).padding(.3);
  // cfg.ntAngosto: menos marcas en el celular, si los rótulos son largos ("300%", artículo de los países ricos)
  const nt = angosto && cfg.ntAngosto ? cfg.ntAngosto : 5;
  g.append("g").attr("class","grilla").call(d3.axisTop(x).ticks(nt).tickSize(-data.length*fila).tickFormat("")).call(s => s.select(".domain").remove());
  g.append("g").attr("class","eje").call(d3.axisTop(x).ticks(nt).tickFormat(cfg.af || (v => v + "%")).tickSize(0).tickPadding(6)).call(s => s.select(".domain").remove());
  if (cfg.ref != null) {
    // la línea de referencia es la de la OCDE salvo que cfg.refC diga otro color (el violeta es solo para la OCDE)
    g.append("line").attr("x1",x(cfg.ref)).attr("x2",x(cfg.ref)).attr("y1",-4).attr("y2",data.length*fila).attr("stroke",css(cfg.refC || "--ocde")).attr("stroke-dasharray","4 3").attr("stroke-width",2);
    const rl = g.append("text").attr("x", x(cfg.ref) + 5).attr("y", data.length*fila + 6).attr("class","etq-fuerte").attr("fill",css(cfg.refC || "--ocde")).text(cfg.refLab);
    // si el rótulo no entra a la derecha de la línea, va a la izquierda
    if (x(cfg.ref) + 5 + rl.node().getComputedTextLength() > iw + 40) rl.attr("x", x(cfg.ref) - 5).attr("text-anchor", "end");
  }
  // cfg.mejor ("sube" o "baja", etapa 16): el punto de después y el tramo en verde si el cambio es bueno y en rojo si es malo, y la
  // provincia elegida se distingue solo por la opacidad de las demás y su nombre en negrita
  const mejoro = d => cfg.mejor === "baja" ? d[b] < d[a] : d[b] > d[a];
  const tono = (d, suave) => d[b] === d[a] ? css("--faint") : css(`--${mejoro(d) ? "bueno" : "malo"}${suave ? "-suave" : ""}`);
  // con cfg.sinProv (países, no provincias), nada sigue a la provincia elegida
  const opac = d => !cfg.sinProv && prov && d.codigo_indec !== prov ? ATENUADO(.45) : 1;
  const relleno = d => cfg.mejor ? tono(d) : d.codigo_indec === prov ? css("--celeste-fuerte") : css("--celeste");
  const f = g.selectAll("g.f").data(data).join("g").attr("transform", d => `translate(0,${y(d.codigo_indec) + y.bandwidth()/2})`)
    .attr("opacity", opac);
  const tramo = f.append("line").attr("x1", d => x(d[b])).attr("x2", d => x(d[a])).attr("stroke", d => cfg.mejor ? tono(d, true) : css("--celeste-suave")).attr("stroke-width", 5).attr("stroke-linecap","round");
  f.append("circle").attr("cx", d => x(d[a])).attr("r", 5).attr("fill", css("--bg")).attr("stroke", css(cfg.mejor ? "--faint" : "--celeste")).attr("stroke-width", 2);
  const punto = f.append("circle").attr("cx", d => x(d[b])).attr("r", 5.5).attr("fill", relleno);
  const nombres = f.append("text").attr("x", -10).attr("dy",".35em").attr("text-anchor","end").attr("class", d => claseProv(d, "etq")).text(d => angosto && IDIOMA === "en" ? EN.corto(d.territorio) : d.territorio);
  el.resaltar = () => { pasar(f).attr("opacity", opac); pasar(punto).attr("fill", relleno); nombres.attr("class", d => claseProv(d, "etq")); };
  const valor = f.append("text").attr("x", d => x(Math.max(d[a], d[b])) + 10).attr("dy",".35em").attr("class","etq-suave").text(d => vf(d[b]));
  if (cfg.mejor) valor.style("fill", d => d[b] === d[a] ? null : css(mejoro(d) ? "--bueno-texto" : "--malo-texto"));
  if (cfg.anim) {
    // el punto viaja desde el valor de antes hasta el de después: la animación cuenta el cambio
    tramo.attr("x1", d => x(d[a])).transition().delay(escalon).duration(DUR_G).ease(EASE).attr("x1", d => x(d[b]));
    punto.attr("cx", d => x(d[a])).transition().delay(escalon).duration(DUR_G).ease(EASE).attr("cx", d => x(d[b]));
    valor.attr("opacity", 0).transition().delay(escalon).duration(DUR_G).attr("opacity", 1);
  }
  // el cuadro (etapa 16): los dos valores, el cambio en palabras si es un cambio en el tiempo y los valores del país (cfg.pais)
  const r1v = v => +(+v).toFixed(1);
  const cambioTxt = d => { const c = r1v(r1v(d[b]) - r1v(d[a])); return c === 0 ? tr("Sin cambio") : `${c < 0 ? tr("Bajó") : tr("Subió")} ${n1(Math.abs(c))}${cfg.uDif || ""}`; };
  f.on("pointerenter", function(ev, d) { const yy = y(d.codigo_indec) + 24; mostrarTip(el, `<b>${d.territorio}</b><br>${la}: ${vf(d[a])}<br>${lb}: ${vf(d[b])}` +
      (cfg.mejor ? `<br>${cambioTxt(d)}` : "") + (cfg.pais ? `<br><span class="tip-pais">${tr("País")}: ${vf(cfg.pais[0])} ${tr("y")} ${vf(cfg.pais[1])}</span>` : ""), x(d[b]) + (angosto?118:150), yy); })
   .on("pointerleave", ocultarSiMouse);
}

function columnas(el, cfg) {
  const MES = IDIOMA === "en" ? ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"] : ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
  const C = lienzo(el, 280, {t:26, r:6, b:28, l:6});
  const {g, iw, ih} = C, data = cfg.data;
  const x = d3.scaleBand().domain(data.map(d => d.mes)).range([0, iw]).padding(.22);
  const y = d3.scaleLinear().domain([0, d3.max(data, d => d.gwh) * 1.08]).range([ih, 0]);
  const mx = d3.max(data, d => d.gwh), mn = d3.min(data, d => d.gwh);
  const cols = g.selectAll("rect").data(data).join("rect").attr("x", d => x(d.mes)).attr("width", x.bandwidth()).attr("rx", rBarra(x.bandwidth()))
    .attr("y", d => y(d.gwh)).attr("height", d => ih - y(d.gwh))
    .attr("fill", d => d.gwh === mx ? css("--celeste-fuerte") : d.gwh === mn ? css("--sol") : css("--celeste"));
  const vals = g.selectAll("text.v").data(data).join("text").attr("class","etq-suave").attr("text-anchor","middle")
    .attr("x", d => x(d.mes) + x.bandwidth()/2).attr("y", d => y(d.gwh) - 6)
    .text(d => el.clientWidth < 520 ? n1(d.gwh/1000) : n0(d.gwh));
  if (cfg.anim) {
    cols.attr("y", ih).attr("height", 0).transition().delay(escalon).duration(DUR_G).ease(EASE)
      .attr("y", d => y(d.gwh)).attr("height", d => ih - y(d.gwh));
    vals.attr("opacity", 0).transition().delay(escalon).duration(DUR_G).attr("opacity", 1);
  }
  g.append("g").attr("class","eje").attr("transform",`translate(0,${ih})`).call(d3.axisBottom(x).tickFormat(m => MES[m-1]).tickSize(0).tickPadding(8)).call(a => a.select(".domain").remove());
  if (el.clientWidth < 520) g.append("text").attr("class","etq-suave").attr("x",0).attr("y",-12).text(tr("Miles de GWh"));
}


// Franjas de temperatura: un rectángulo por año, del celeste (más frío) al rojo (más cálido)
function franjas(el, cfg) {
  const data = cfg.data, angosto = el.clientWidth < 520;
  const C = lienzo(el, angosto ? 190 : 230, {t:8, r:4, b:30, l:4});
  const {g, iw, ih} = C;
  const x = d3.scaleBand().domain(data.map(d => d.anio)).range([0, iw]).padding(0);
  const ext = d3.max(data, d => Math.abs(d[cfg.k]));
  const color = d3.scaleLinear().domain([-ext, -ext / 2, 0, ext / 2, ext])
    .range(["#2C74B5", "#9CC4EA", "#F4F1EA", "#F0A35A", "#C8102E"].map(c => tono(c))).clamp(true);
  const r = g.selectAll("rect").data(data).join("rect").attr("x", d => x(d.anio)).attr("width", x.bandwidth() + .5)
    .attr("y", 0).attr("height", ih).attr("fill", d => color(d[cfg.k]));
  if (cfg.anim) r.attr("opacity", 0).transition().delay(escalon).duration(DUR_G).attr("opacity", 1);
  const decadas = data.map(d => d.anio).filter(a => a % 10 === 0 && (!angosto || a % 20 === 0));
  g.append("g").attr("class","eje").attr("transform", `translate(0,${ih})`)
    .call(d3.axisBottom(x).tickValues(decadas).tickSize(4).tickPadding(6)).call(a => a.select(".domain").remove());
  const fmt = v => (v > 0 ? "+" : "") + n2(v) + " °C";
  r.on("pointerenter", function(ev, d) { d3.select(this).attr("stroke", css("--ink")).attr("stroke-width", 1.5);
      mostrarTip(el, `<b>${d.anio}</b><br>${fmt(d[cfg.k])}`, x(d.anio) + x.bandwidth() / 2 + 4, 10); })
   .on("pointerleave", function() { d3.select(this).attr("stroke", null); ocultarTip(); });
}



/* Barras horizontales apiladas al 100%: una fila por provincia (elecciones) */
function apiladasH(el, cfg) {
  const data = enNombres(cfg.data), angosto = el.clientWidth < 520, fila = angosto ? 20 : 24;
  // con banderas, el lugar de los nombres crece lo que ocupa la bandera y un poco más ("Fernández de Kirchner" entra entero en el celular)
  const izq = cfg.izq ? cfg.izq(angosto) : cfg.bandera ? (angosto ? 172 : 190) : (angosto ? 112 : 150), xNom = cfg.bandera || cfg.marca ? -40 : -10;
  // a la derecha, lugar para que el "100%" del eje no se corte
  const C = lienzo(el, data.length * fila + 30, {t:22, r:18, b:6, l: izq});
  const {g, iw} = C;
  // por defecto, porcentajes de 0 a 100 (cfg.max, cfg.ticks y cfg.ejeF cambian la escala, como en los años en el Congreso)
  const x = d3.scaleLinear().domain([0, cfg.max || 100]).range([0, iw]);
  const y = d3.scaleBand().domain(data.map(d => d.codigo_indec)).range([0, data.length * fila]).padding(.22);
  g.append("g").attr("class","eje").call(d3.axisTop(x).tickValues(cfg.ticks || [0, 25, 50, 75, 100]).tickFormat(cfg.ejeF || (v => v + "%")).tickSize(0).tickPadding(6)).call(a => a.select(".domain").remove());
  const f = g.selectAll("g.f").data(data).join("g").attr("class","f").attr("transform", d => `translate(0,${y(d.codigo_indec)})`);
  const clase = d => (cfg.fuerte ? cfg.fuerte(d) : d.codigo_indec === prov || d.codigo_indec === "00") ? "etq-fuerte" : "etq";
  // con cfg.sinProv, las filas no son provincias (personas, años) y la provincia elegida no aclara las demás
  const opac = d => !cfg.sinProv && prov && d.codigo_indec !== prov && d.codigo_indec !== "00" ? .55 : 1;
  const nombres = f.append("text").attr("x", xNom).attr("y", y.bandwidth()/2).attr("dy",".35em").attr("text-anchor","end").attr("class", clase).text(d => angosto && IDIOMA === "en" ? EN.corto(d.territorio) : d.territorio);
  // nombres largos (personas): se cortan con puntos suspensivos y el completo queda en el cuadro
  if (cfg.recortar) nombres.each(function() { recortarEtq(this, izq + xNom - 4); });
  // banderas con las esquinas redondeadas como en el resto del sitio: un recorte para todas (en proporción a cada imagen)
  let esquinas = "";
  if (cfg.bandera) {
    esquinas = `band${++nRecorte}`;
    C.svg.append("defs").append("clipPath").attr("id", esquinas).attr("clipPathUnits", "objectBoundingBox")
      .append("rect").attr("width", 1).attr("height", 1).attr("rx", 3 / 24).attr("ry", 3 / 16);
  }
  if (cfg.bandera) f.each(function(d) {
    // bandera de 24 x 16 con el mismo borde que en el resto del sitio, o un ícono neutro si la fila reúne a varias provincias
    const v = cfg.bandera(d), s = d3.select(this), y0 = (y.bandwidth() - 16) / 2;
    if (typeof v === "number") {
      s.append("rect").attr("class", "bandera-grupo").attr("x", -34).attr("y", y0).attr("width", 24).attr("height", 16).attr("rx", 3);
      s.append("text").attr("class", "bandera-grupo-n").attr("x", -22).attr("y", y0 + 8).attr("dy", ".35em").attr("text-anchor", "middle").text(v);
    } else if (NOMBRES[v]) {
      s.append("image").attr("href", `${RAIZ}datos/banderas/${v}.png`).attr("x", -34).attr("y", y0).attr("width", 24).attr("height", 16).attr("preserveAspectRatio", "none")
        .attr("clip-path", `url(#${esquinas})`);
      s.append("rect").attr("class", "bandera-borde").attr("x", -33.5).attr("y", y0 + .5).attr("width", 23).attr("height", 15).attr("rx", 2.5);
    }
  });
  // una marca cuadrada antes del nombre, en el lugar de la bandera (los escudos de los clubes de Deportes, 14 de diciembre de 2026):
  // cfg.marca(g, d, lado) dibuja en g, que ya está en su lugar
  if (cfg.marca) f.each(function(d) {
    const lado = Math.min(20, fila - 4);
    cfg.marca(d3.select(this).append("g").attr("class", "marca").attr("transform", `translate(${-12 - lado},${(y.bandwidth() - lado) / 2})`), d, lado);
  });
  // de noche, la tinta de cada tramo sale del color que se ve, ya atenuado: sobre un celeste a media luz, la negra no se lee
  const tintaV = d => p => DE_NOCHE ? tintaSobre(d3.interpolateRgb(css("--bg"), p.k.c)(opac(d))) : p.k.texto || tintaSobre(p.k.c);
  el.resaltar = () => { nombres.attr("class", clase); f.each(function(d) { pasar(d3.select(this).selectAll("rect.parte")).attr("opacity", opac(d));
    if (DE_NOCHE) d3.select(this).selectAll("text.v").attr("fill", tintaV(d)); }); };
  f.each(function(d) {
    let acc = 0;
    const partes = cfg.claves.map(k => { const v = d[k.k] || 0, p = {k, x0: acc, v}; acc += v; return p; });
    const tramos = d3.select(this).append("g").attr("clip-path", recorte(C.svg, 0, 0, x(acc) - 1, y.bandwidth(), rBarra(y.bandwidth())));
    const r = tramos.selectAll("rect.parte").data(partes).join("rect").attr("class", "parte").attr("y", 0).attr("height", y.bandwidth())
      .attr("x", p => x(p.x0)).attr("width", p => Math.max(0, x(p.x0 + p.v) - x(p.x0) - (p.v > 0 ? 1 : 0))).attr("fill", p => p.k.c)
      .attr("opacity", opac(d));
    // con cfg.sinValores, solo el texto del final (los máximos tribunales: "3 de 7" ya dice lo que dirían los tramos). cfg.valF cambia el
    // formato de los valores (por defecto, sin decimales) y cfg.minValor, el ancho desde el que se escriben (los de seis cifras no entran en 34)
    const t = d3.select(this).selectAll("text.v").data(partes.filter(p => !cfg.sinValores && x(p.x0 + p.v) - x(p.x0) > (cfg.minValor || 34))).join("text").attr("class","v")
      .attr("x", p => x(p.x0) + 5).attr("y", y.bandwidth()/2).attr("dy",".35em").attr("font-size", 11.5).attr("font-family","var(--mono)")
      .attr("fill", tintaV(d)).text(p => (cfg.valF || n0)(p.v));
    if (cfg.anim) { r.attr("width", 0).transition().duration(DUR_G).ease(EASE).attr("width", p => Math.max(0, x(p.x0 + p.v) - x(p.x0) - (p.v > 0 ? 1 : 0)));
      aparecer(t, 150); }
    // un texto al final de la barra (el total de años)
    if (cfg.alFinal) { const tf = d3.select(this).append("text").attr("x", x(acc) + 5).attr("y", y.bandwidth()/2).attr("dy",".35em").attr("font-size", 11.5)
      .attr("font-family","var(--mono)").attr("fill", "var(--ink)").text(cfg.alFinal(d)); if (cfg.anim) aparecer(tf, 150); }
  });
  f.on("pointerenter", function(ev, d) {
      mostrarTip(el, `<b>${d.territorio}</b>${cfg.tipExtra ? cfg.tipExtra(d) : ""}<br>` + cfg.claves.filter(k => d[k.k] != null).map(k => `<span style="color:${k.c}">■</span> ${k.lab}: ${(cfg.tipF || pct)(d[k.k])}`).join("<br>"),
        izq + iw / 2, y(d.codigo_indec) + 22); })
   .on("pointerleave", ocultarSiMouse);
}

/* Columnas apiladas por año (composición del Congreso) */
function columnasApiladas(el, cfg) {
  const data = cfg.data, angosto = el.clientWidth < 520;
  // cfg.marca(g, d, lado): una marca cuadrada debajo de cada columna, sobre el año (las banderas de las sedes en Deportes, 18 de diciembre de
  // 2026). Donde las columnas son muy angostas no va
  const lado = cfg.marca ? Math.min(20, Math.floor(Math.max(300, el.clientWidth) / data.length * .8)) : 0, conMarca = lado >= 11;
  const C = lienzo(el, (angosto ? 300 : 340) + (conMarca ? lado + 6 : 0), {t:14, r:8, b:28 + (conMarca ? lado + 6 : 0), l: cfg.l || 36});
  const {g, iw, ih} = C;
  const x = d3.scaleBand().domain(data.map(d => d.anio)).range([0, iw]).padding(.18);
  const tot = d => d3.sum(cfg.claves, k => d[k.k] || 0);
  const y = d3.scaleLinear().domain([0, d3.max(data, tot)]).nice().range([ih, 0]);
  g.append("g").attr("class","grilla").call(d3.axisLeft(y).ticks(5).tickSize(-iw).tickFormat("")).call(a => a.select(".domain").remove());
  g.append("g").attr("class","eje").call(d3.axisLeft(y).ticks(5).tickSize(0).tickPadding(6).tickFormat(cfg.af || null)).call(a => a.select(".domain").remove());
  g.append("g").attr("class","eje").attr("transform",`translate(0,${ih})`)
    .call(d3.axisBottom(x).tickValues(data.map(d => d.anio).filter((a, i) => cfg.cadaTick ? i % (angosto ? cfg.cadaTick * 2 : cfg.cadaTick) === 0 : a % (angosto ? 8 : 4) === 0))
      .tickSize(0).tickPadding(8 + (conMarca ? lado + 6 : 0))).call(a => a.select(".domain").remove());
  const col = g.selectAll("g.c").data(data).join("g").attr("class","c").attr("transform", d => `translate(${x(d.anio)},0)`);
  col.each(function(d) {
    let acc = 0;
    const partes = cfg.claves.map(k => { const v = d[k.k] || 0, p = {k, y0: acc, v}; acc += v; return p; });
    const r = d3.select(this).append("g").attr("clip-path", recorte(C.svg, 0, y(acc), x.bandwidth(), ih - y(acc), rBarra(x.bandwidth())))
      .selectAll("rect").data(partes).join("rect").attr("width", x.bandwidth()).attr("fill", p => p.k.c)
      .attr("y", p => y(p.y0 + p.v)).attr("height", p => y(p.y0) - y(p.y0 + p.v));
    if (cfg.anim) r.attr("y", ih).attr("height", 0).transition().delay(x(d.anio) / iw * 150).duration(DUR_G).ease(EASE)
      .attr("y", p => y(p.y0 + p.v)).attr("height", p => y(p.y0) - y(p.y0 + p.v));
  });
  if (conMarca) col.each(function(d) { cfg.marca(d3.select(this).append("g").attr("transform", `translate(${(x.bandwidth() - lado) / 2},${ih + 7})`), d, lado); });
  col.append("rect").attr("width", x.bandwidth() + 2).attr("x", -1).attr("height", ih + (conMarca ? lado + 8 : 0)).attr("fill","transparent")
    .on("pointerenter", function(ev, d) {
      mostrarTip(el, `<b>${d.periodo || d.anio}</b>, ${(cfg.vf || (v => v))(tot(d))} ${cfg.unidad || "bancas"}<br>` + cfg.claves.filter(k => d[k.k]).map(k => `<span style="color:${k.c}">■</span> ${k.lab}: ${(cfg.vf || (v => v))(d[k.k])}`).join("<br>"), (cfg.l || 36) + x(d.anio) + x.bandwidth() / 2, 10); })
    .on("pointerleave", ocultarSiMouse);
}

/* Mapa de provincias: color según el porcentaje del territorio protegido y círculos para las áreas nacionales */
let GEO = null;
const cargarGeo = () => GEO ? Promise.resolve(GEO) : fetch(RAIZ + "datos/provincias.geojson").then(r => r.json()).then(j => (GEO = j));

/* Mapa de provincias (etapa 42, para las pensiones por discapacidad): el color divide a las 24 jurisdicciones en cinco grupos de casi el
   mismo tamaño (quintiles), con la escala de colores del mapa por departamento. La Ciudad de Buenos Aires, que en el mapa del país no se ve
   ni se puede tocar, va aparte en un cuadrado unido a su lugar. La provincia elegida en Tu provincia lleva el borde oscuro. El cuadro sale al
   pasar el mouse o al tocar y la tabla de la ficha es la alternativa al mapa. cfg: filas (codigo_indec, territorio y el valor), k, nombre,
   vf (formato), cortes (opcional) y extra (opcional, más renglones del cuadro) */
function mapaProv(el, cfg) {
  if (!GEO) {
    if (!el.querySelector("svg")) esperando(el);
    cargarGeo().then(() => mapaProv(el, cfg)).catch(() => sinDatos(el, tr("No se pudo cargar el mapa.")));
    return;
  }
  // en inglés, los nombres de las provincias y CABA (Buenos Aires City), como en mapaDep
  const nomP = s => IDIOMA === "en" ? EN.nom(s) : s;
  const val = Object.fromEntries(cfg.filas.filter(r => r.codigo_indec !== "00").map(r => [r.codigo_indec, r]));
  // se dibuja al ancho real del contenedor (desde 220 píxeles), sin achicarlo: así la leyenda conserva el tamaño de su letra en el celular
  const w = Math.min(cfg.max || 560, Math.max(220, el.clientWidth)), h = Math.round(w * 1.55);
  el.innerHTML = ""; el.removeAttribute("aria-busy");
  const svg = d3.select(el).append("svg").attr("class", "mapa-prov").attr("viewBox", `0 0 ${w} ${h + 44}`).style("max-width", w + "px").attr("role", "img")
    .attr("aria-label", `${tr("Mapa de las provincias")}: ${IDIOMA === "en" ? cfg.nombre.charAt(0).toLowerCase() + cfg.nombre.slice(1) : cfg.nombre.toLowerCase()}`);
  const proy = d3.geoMercator().fitExtent([[6, 6], [w - 6, h - 6]], GEO), camino = d3.geoPath(proy);
  const vals = Object.values(val).map(r => r[cfg.k]).filter(v => v != null).sort(d3.ascending);
  const cortes = cfg.cortes || [.2, .4, .6, .8].map(q => d3.quantile(vals, q));
  const escala = d3.scaleThreshold().domain(cortes).range(COLORES_DEP);
  const color = c => val[c]?.[cfg.k] == null ? css("--line") : escala(val[c][cfg.k]);
  const tipo = c => { const r = val[c];
    return `<b>${nomP(r ? r.territorio : NOMBRES[c])}</b><br>${cfg.nombre}: ${r && r[cfg.k] != null ? cfg.vf(r[cfg.k]) : tr("sin dato")}` + (cfg.extra && r ? cfg.extra(r) : ""); };
  const provs = svg.append("g").selectAll("path").data(GEO.features).join("path").attr("class", "prov").attr("d", camino)
    .attr("fill", f => color(f.properties.codigo_indec));
  // la Ciudad, aparte: un cuadrado sobre el Río de la Plata, unido a su lugar con una línea
  const [cx, cy] = proy([-58.44, -34.61]), lado = Math.max(16, Math.round(w * .045)), bx = Math.min(w - lado - 4, cx + 24), by = cy - lado - 16;
  const caba = svg.append("g").attr("class", "caba-aparte");
  caba.append("line").attr("x1", cx).attr("y1", cy).attr("x2", bx).attr("y2", by + lado / 2);
  caba.append("rect").datum({properties: {codigo_indec: "02"}}).attr("class", "prov").attr("x", bx).attr("y", by).attr("width", lado).attr("height", lado)
    .attr("rx", 2).attr("fill", color("02"));
  caba.append("text").attr("class", "mp-ley").attr("x", bx + lado / 2).attr("y", by - 4).attr("text-anchor", "middle").text(tr("CABA"));
  const todas = svg.selectAll(".prov");
  const marcar = () => { todas.classed("elegida", d => d.properties.codigo_indec === prov); provs.filter(".elegida").raise(); };
  marcar(); el.resaltar = marcar;
  if (cfg.anim && !REDUCIR) todas.attr("opacity", 0).transition().delay(escalon).duration(DUR_G).attr("opacity", 1);
  todas.on("pointermove pointerdown", (ev, d) => { const [mx, my] = d3.pointer(ev, el); mostrarTip(el, tipo(d.properties.codigo_indec), mx, my); })
    .on("pointerleave", ocultarSiMouse);
  // leyenda: los cinco grupos con sus cortes
  const paso = Math.min(50, (w - 12) / 5), ley = svg.append("g").attr("transform", `translate(${Math.max(6, w / 2 - paso * 2.5)},${h + 8})`);
  COLORES_DEP.forEach((c, i) => ley.append("rect").attr("x", i * paso).attr("width", paso - 2).attr("height", 10).attr("rx", 2).attr("fill", c));
  ["", ...cortes.map(v => cfg.vf(v))].forEach((t, i) => ley.append("text").attr("class", "mp-ley").attr("x", i * paso).attr("y", 26)
    .attr("text-anchor", i ? "middle" : "start").text(t));
}

/* Mapa por departamento (etapa 18): un indicador del Censo 2022 en los 527 departamentos, con la geometría de la herramienta de
   departamentos (se baja una sola vez para todas las fichas). El color divide a los departamentos en cinco grupos del mismo tamaño.
   Con una provincia elegida en Tu provincia, el mapa se acerca a ella y la mantiene en su escala de colores del país. Tocar el mapa
   no elige la provincia: eso se hace solo en Tu provincia. */
let TOPO_DEP = null;
const cargarTopoDep = () => TOPO_DEP ? Promise.resolve(TOPO_DEP) : d3.json(RAIZ + "datos/departamentos.topo.json").then(t => (TOPO_DEP = t));
const COLORES_DEP = ["#EEF5FC", "#BBD6EF", "#7FB0DD", "#3F86C6", "#1F5E97"].map(c => tono(c));
function mapaDep(el, cfg) {
  if (!TOPO_DEP) {
    if (!el.querySelector("svg")) esperando(el);
    cargarTopoDep().then(() => mapaDep(el, cfg)).catch(() => sinDatos(el, tr("No se pudo cargar el mapa.")));
    return;
  }
  const nomP = c => IDIOMA === "en" ? EN.nom(NOMBRES[c]) : NOMBRES[c];
  const obj = TOPO_DEP.objects.departamentos, todos = topojson.feature(TOPO_DEP, obj).features;
  const val = Object.fromEntries(cfg.filas.map(r => [r.codigo_dep, r[cfg.k]]));
  const enProv = NOMBRES[prov] ? todos.filter(f => f.properties.prov === prov) : todos;
  const w = Math.min(560, Math.max(220, el.clientWidth)), h = NOMBRES[prov] ? Math.round(w * 1.1) : Math.round(w * 1.55);
  el.innerHTML = ""; el.removeAttribute("aria-busy"); el.resaltar = null;
  const svg = d3.select(el).append("svg").attr("viewBox", `0 0 ${w} ${h + 44}`).attr("role", "img")
    .attr("aria-label", `${tr("Mapa por departamento")}: ${IDIOMA === "en" ? cfg.nombre.charAt(0).toLowerCase() + cfg.nombre.slice(1) : cfg.nombre.toLowerCase()}${NOMBRES[prov] ? ", " + nomP(prov) : ""}`);
  const proy = d3.geoMercator().fitExtent([[6, 6], [w - 6, h - 6]], {type: "FeatureCollection", features: enProv}), camino = d3.geoPath(proy);
  const vals = todos.map(f => val[f.properties.id]).filter(v => v != null).sort(d3.ascending);
  const cortes = [.2, .4, .6, .8].map(q => d3.quantile(vals, q));
  const escala = d3.scaleThreshold().domain(cortes).range(COLORES_DEP);
  const deps = svg.append("g").selectAll("path").data(enProv).join("path").attr("class", "dep").attr("d", camino)
    .attr("fill", f => val[f.properties.id] == null ? css("--line") : escala(val[f.properties.id]));
  if (cfg.anim && !REDUCIR) deps.attr("opacity", 0).transition().delay(escalon).duration(DUR_G).attr("opacity", 1);
  const geoms = NOMBRES[prov] ? {type: "GeometryCollection", geometries: obj.geometries.filter(x => x.properties.prov === prov)} : obj;
  svg.append("path").attr("class", "limite").attr("d", camino(topojson.mesh(TOPO_DEP, geoms, (a, b) => a.properties.prov !== b.properties.prov || a === b)));
  deps.on("pointermove pointerdown", (ev, f) => {
    const v = val[f.properties.id], [mx, my] = d3.pointer(ev, el);
    mostrarTip(el, `<b>${f.properties.nombre}</b>, ${NOMBRES[f.properties.prov] ? nomP(f.properties.prov) : ""}<br>${cfg.nombre}: ${v == null ? cfg.sin || tr("sin dato") : (cfg.tf || cfg.vf)(v)}` +
      (cfg.extra ? cfg.extra(f.properties.id) : ""), mx, my);
  }).on("pointerleave", ocultarSiMouse);
  // leyenda: los cinco grupos con sus cortes. Con cfg.cero, antes va el gris de los departamentos sin valor, con su nombre (la soja: los
  // que no la siembran, que si no se confunden con el celeste más claro)
  const paso = Math.min(50, (w - 12) / (cfg.cero ? 6 : 5)), x0 = cfg.cero ? paso + 4 : 0;
  const ley = svg.append("g").attr("transform", `translate(${Math.max(6, w / 2 - (paso * 5 + x0) / 2)},${h + 8})`);
  if (cfg.cero) {
    ley.append("rect").attr("width", paso - 2).attr("height", 10).attr("rx", 2).attr("fill", css("--line"));
    ley.append("text").attr("class", "mp-ley").attr("x", (paso - 2) / 2).attr("y", 26).attr("text-anchor", "middle").text(cfg.cero);
  }
  COLORES_DEP.forEach((c, i) => ley.append("rect").attr("x", x0 + i * paso).attr("width", paso - 2).attr("height", 10).attr("rx", 2).attr("fill", c));
  ["", ...cortes.map(v => cfg.vf(v))].forEach((t, i) => ley.append("text").attr("class", "mp-ley").attr("x", x0 + i * paso).attr("y", 26)
    .attr("text-anchor", i ? "middle" : "start").text(t));
}

/* Mapa de los pozos no convencionales (etapa 19): cada pozo es un punto con el color del año en que empezó a producir, sobre las áreas de
   concesión. Dos vistas: la cuenca Neuquina y todo el país. Al pasar el mouse (o tocar), el pozo más cercano, a menos de 10 píxeles, o el
   área que queda debajo. No sigue a la provincia elegida: la cuenca cruza provincias, y la provincia se elige solo en Tu provincia. */
let TOPO_CONC = null;
const cargarConc = () => TOPO_CONC ? Promise.resolve(TOPO_CONC) : d3.json(RAIZ + "datos/concesiones.topo.json").then(t => (TOPO_CONC = t));
const PROV_CUENCA = new Set(["Neuquén", "Rio Negro", "Mendoza", "La Pampa"]);
// los textos del mapa de pozos, que usan la página Petróleo y gas y Dato por dato: su inglés está en scripts/en/comun.js, uno solo para las dos
const POZOS_TX = textosDe("pozos", {
  nombre: (n, cuenca) => `Mapa de los ${n0(n)} pozos no convencionales${cuenca ? " de la cuenca Neuquina" : " del país"} sobre las áreas de concesión`,
  nomProv: n => n,
  fecha: p => `${MESES[+p.inicio.slice(5, 7) - 1]} de ${p.inicio.slice(0, 4)}`,
  tipPozo: (p, fecha) => `<b>${p.sigla}</b><br>${p.empresa}<br>Área ${tituloArea(p.area)}<br>${p.recurso}, pozo de ${p.tipo.toLowerCase()}<br>Empezó a producir en ${fecha}<br>` +
    (p.act ? `En ${PG.map_mes}: ${n0(p.pet_bpd)} barriles de petróleo y ${n1(p.gas_miles_m3d)} mil m³ de gas por día` : `No produjo en ${PG.map_mes}`),
  tipArea: (f, a) => `<b>${tituloArea(f.properties.nombre)}</b>` + (a ? `<br>${a.empresa}<br>En ${PG.areas_anio}: ${kbdF(a.pet_kbd)} mil barriles de petróleo ` +
    `y ${n1(a.gas_mmm3d)} millones de m³ de gas por día` + (a.pct_pet_nc > 0 ? `<br>No convencional: ${pct(a.pct_pet_nc)} del petróleo` : "") : `<br>Sin producción en ${PG.areas_anio}`),
});
function mapaPozos(el, cfg) {
  const L = POZOS_TX;
  if (!GEO || !TOPO_CONC) {
    if (!el.querySelector("svg")) esperando(el);
    Promise.all([cargarGeo(), cargarConc()]).then(() => mapaPozos(el, cfg)).catch(() => sinDatos(el, tr("No se pudo cargar el mapa.")));
    return;
  }
  const cuenca = cfg.vista !== "pais", pozos = T.pozos_no_convencionales;
  const w = Math.min(640, Math.max(300, el.clientWidth)), h = Math.round(w * (cuenca ? .92 : 1.55));
  el.innerHTML = ""; el.removeAttribute("aria-busy"); el.resaltar = null;
  // el fondo (provincias y áreas) se dibuja entero: el gráfico lo recorta a su recuadro
  const svg = d3.select(el).append("svg").attr("viewBox", `0 0 ${w} ${h}`).attr("role", "img").style("overflow", "hidden")
    .attr("aria-label", L.nombre(pozos.length, cuenca));
  // la cuenca se encuadra con el 96% central de sus pozos, así unos pocos alejados no achican el resto
  const enC = pozos.filter(p => PROV_CUENCA.has(p.provincia)), qx = enC.map(p => p.x).sort(d3.ascending), qy = enC.map(p => p.y).sort(d3.ascending);
  const [x0, x1, y0, y1] = [d3.quantile(qx, .02), d3.quantile(qx, .98), d3.quantile(qy, .02), d3.quantile(qy, .98)];
  const marco = cuenca ? {type: "MultiPoint", coordinates: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]} : GEO;
  const proy = d3.geoMercator().fitExtent([[10, 10], [w - 10, h - 10]], marco), camino = d3.geoPath(proy);
  const areas = topojson.feature(TOPO_CONC, TOPO_CONC.objects.concesiones).features;
  const prodArea = Object.fromEntries(T.areas_produccion.map(a => [a.codigo, a]));
  svg.append("g").selectAll("path").data(GEO.features).join("path").attr("d", camino).attr("fill", css("--superficie-2")).attr("stroke", css("--borde")).attr("stroke-width", .8);
  svg.append("g").selectAll("path").data(areas).join("path").attr("d", camino).attr("fill", tono("#DCE8F4")).attr("stroke", tono("#9DB9D6")).attr("stroke-width", .5);
  // en la cuenca, el nombre de cada provincia en el centro de la parte que se ve, debajo de los pozos
  if (cuenca) svg.append("g").selectAll("text").data(GEO.features.map(f => {
    const [[a, b], [c, d]] = camino.bounds(f), x0 = Math.max(a, 0), x1 = Math.min(c, w), y0 = Math.max(b, 0), y1 = Math.min(d, h);
    return {n: L.nomProv(NOMBRES[f.properties.codigo_indec] || f.properties.nombre), x: (x0 + x1) / 2, y: (y0 + y1) / 2, ok: x1 - x0 > 80 && y1 - y0 > 40};
  }).filter(d => d.ok)).join("text").attr("class", "etq-suave").attr("x", d => d.x).attr("y", d => d.y).attr("text-anchor", "middle").attr("opacity", .8).text(d => d.n);
  const cortes = PG.map_cortes, r = cuenca ? 2.3 : 1.6;
  const vis = pozos.map(p => { const [px, py] = proy([p.x, p.y]); return {...p, px, py, c: d3.bisectLeft(cortes, +p.inicio.slice(0, 4)), act: p.pet_bpd > 0 || p.gas_miles_m3d > 0}; })
    .filter(p => p.px >= 0 && p.px <= w && p.py >= 0 && p.py <= h).sort((a, b) => a.act - b.act || a.c - b.c);  // los que producen y los más nuevos, arriba
  const opac = p => p.act ? .95 : .35;
  const puntos = svg.append("g").selectAll("circle").data(vis).join("circle").attr("cx", p => p.px).attr("cy", p => p.py).attr("r", r)
    .attr("fill", p => COL_POZOS[p.c]).attr("opacity", opac);
  if (cfg.anim && !REDUCIR) puntos.attr("opacity", 0).transition().delay(p => p.c * 35).duration(DUR_G).attr("opacity", opac);
  const borde = svg.append("path").attr("fill", "none").attr("stroke", css("--celeste-fuerte")).attr("stroke-width", 1.6).attr("opacity", 0);
  const anillo = svg.append("circle").attr("r", r + 3.5).attr("fill", "none").attr("stroke", css("--ink")).attr("stroke-width", 1.5).attr("opacity", 0);
  const dl = d3.Delaunay.from(vis, p => p.px, p => p.py);
  const tipPozo = p => L.tipPozo(p, L.fecha(p)), tipArea = L.tipArea;
  const ver = ev => {
    const [sx, sy] = d3.pointer(ev, svg.node()), [ex, ey] = d3.pointer(ev, el), p = vis[dl.find(sx, sy)];
    if (p && Math.hypot(p.px - sx, p.py - sy) < 10) {
      anillo.attr("cx", p.px).attr("cy", p.py).attr("opacity", 1); borde.attr("opacity", 0);
      return mostrarTip(el, tipPozo(p), ex, ey);
    }
    anillo.attr("opacity", 0);
    const ll = proy.invert([sx, sy]), f = ll && areas.find(f => d3.geoContains(f, ll));
    if (f) { borde.attr("d", camino(f)).attr("opacity", 1); return mostrarTip(el, tipArea(f, prodArea[f.properties.codigo]), ex, ey); }
    borde.attr("opacity", 0); ocultarTip();
  };
  svg.append("rect").attr("width", w).attr("height", h).attr("fill", "transparent").style("touch-action", "pan-y")
    .on("pointermove", ver).on("pointerdown", ver).on("pointerleave", () => { anillo.attr("opacity", 0); borde.attr("opacity", 0); ocultarTip(); });
  // el mapa termina de dibujarse después de bajar la geometría: recién ahí se sabe si va "Descargar imagen"
  const fi = el.closest(".ficha"), bi = fi?.querySelector(".accion.imagen"); if (bi) bi.hidden = !fuenteImagen(fi);
}

/* ---------- fichas ---------- */
const MED = {"ant-mapa": "continente", "ant-pais": "Argentina", "ant-temperatura": "orcadas"};
const M = v => n1(v / 1e6) + " M";
const G = k => document.querySelector(`.grafico[data-g="${k}"]`);
const NAR = css("--celeste-fuerte"), FRI = css("--sol-fuerte"), GRIS = css("--faint");
const CENSO_FRASE = {agua_red: "tenía agua de red pública", cloaca: "tenía desagüe del inodoro a red cloacal", internet: "tenía internet en la vivienda",
  computadora: "tenía computadora, notebook o tableta", nbi: "tenía al menos una necesidad básica insatisfecha"};
function textoCenso(k) {
  const pais = nv.censo[k], [ta, tv] = nv.censo_top[k], [la, lv] = nv.censo_low[k];
  // la cifra destacada ya dice la parte de los hogares del país con cloacas: en esa vista el texto empieza por los extremos
  if (k === "cloaca") return `En el Censo 2022, la parte de los hogares con desagüe del inodoro a red cloacal iba de ${pct(tv)} en ${ta} a ${pct(lv)} en ${la}.`;
  return (k === "sin_cobertura"
    ? `En el Censo 2022, el ${pct(pais)} de las personas del país no tenía obra social, prepaga ni plan estatal de salud, así que dependía solo del sistema público.`
    : `En el Censo 2022, el ${pct(pais)} de los hogares del país ${CENSO_FRASE[k]}.`) + ` El valor más alto fue el de ${ta} (${pct(tv)}) y el más bajo, el de ${la} (${pct(lv)}).`;
}
// La vista "Cantidad" de las fichas de seguridad social por provincia (14 de octubre de 2026, pedido del autor: "el número absoluto por
// provincia, no solo cada 1.000 habitantes"): las tres con más y la que menos, y que para comparar provincias sirve más la proporción
const textoCantidad = (filas, k, inicio, vista) => {
  if (IDIOMA === "en") return EN.f.textoCantidad(filas, k, inicio, vista);
  const ord = [...filas].sort((p, q) => q[k] - p[k]), [p1, p2, p3] = ord, ult = ord[ord.length - 1];
  return `${inicio} ${p1.territorio} tenía la mayor cantidad, ${n0(p1[k])}, seguida por ${p2.territorio}, con ${n0(p2[k])}, ${yE(p3.territorio)}, con ${n0(p3[k])}. ` +
    `${ult.territorio} tenía la menor, ${n0(ult[k])}. La cantidad sigue sobre todo al tamaño de la población, así que para comparar provincias sirve más la vista ${vista}.`;
};
// el eje en mil y en millones ("1 millón", "1,5 millones", nunca "1.000 mil")
const ejeMil = v => IDIOMA === "en" ? EN.f.ejeMil(v) : v >= 1e6 ? (v === 1e6 ? "1 millón" : sin0(n1(v / 1e6)) + " millones") : v >= 1000 ? n0(v / 1000) + " mil" : n0(v);
/* Un error al dibujar un gráfico no corta los demás ni el resto de la página (estabilización, P2-17): se anota en la consola, así la
   prueba de páginas lo sigue viendo y frena la publicación, y en su lugar queda un aviso. Vale para todos los DIB, también los que se
   suman más abajo en el archivo (cada uno pasa por el set del Proxy) */
const protegerDib = base => Object.assign(new Proxy({}, {set(t, k, f) {
  t[k] = typeof f !== "function" ? f : (...a) => {
    try { return f(...a); } catch (e) {
      console.error(`Datina: no se pudo dibujar el gráfico ${k}.`, e);
      const el = G(k); if (el) sinDatos(el, tr("No se pudo dibujar este gráfico."));
    }
  };
  return true;
}}), base);
const DIB = protegerDib({
  exportaciones: a => barrasH(G("exportaciones"), {anim:a, data: T.exportaciones_provincias, k:"usd_por_habitante", ref: nv.ex_pc_pais,
    tip: d => `<b>${d.territorio}</b><br>${n0(d.usd_por_habitante)} dólares por habitante<br>${n0(d.millones_usd)} millones de dólares en total`,
    refLab: `País ${n0(nv.ex_pc_pais)}`, vf: v => n0(v) + " US$", af: n0}),
});

/* ---------- petróleo y gas, construcción y vivienda (etapa 18) ---------- */
Object.assign(MED, {arArea: ""});
const COL_TIPO = {conv: tono("#A9CBEA"), tight: tono("#F6B40E"), shale: tono("#1F5E97")};
const mesPer = p => `${MESES[+p.slice(5, 7) - 1]} de ${p.slice(0, 4)}`;
const tPer = p => +p.slice(0, 4) + (+p.slice(5, 7) - 1) / 12;
const leyenda = (id, claves) => { $(id).innerHTML = claves.map(k => `<span><i style="background:${k.c}"></i>${k.lab}</span>`).join(""); };

/* ---------- política ----------
   Instituciones políticas, con las transferencias, está en scripts/partes/politica.js (plan técnico, fase 5): solo esa página la pide, y
   datina.js la corre con parte("politica") más abajo, después de los presidentes. Acá quedan los nombres que usan también otras páginas
   (los textos de otras secciones, la lupa, "En cifras", el calendario y la Corte) y los dos textos de política que la lupa lee de TX */
const listaY = arr => arr.length > 1 ? arr.slice(0, -1).join(", ") + " " + yE(arr[arr.length - 1]) : arr[0];
// "Límites de estos datos" (pedido del autor del 26 de noviembre de 2026: "Qué no dice este dato" no se entendía y llevaba a confusión): un
// desplegable cerrado, con el aspecto de "Cómo se calcula", dentro de "Fuentes y metodología" de los artículos y la Corte Suprema
function detLimites(lista) {
  return `<details class="nota-calculo nota-limites"><summary>${tr("Límites de estos datos")}</summary><ul>${lista.map(l => `<li>${l}</li>`).join("")}</ul></details>`;
}
const ESP_COLOR = {"Peronismo": tono("#2C74B5", "fuerza"), "UCR y aliados": tono("#D9453B", "fuerza"), "PRO": tono("#F6B40E", "fuerza"), "Cambiemos y Juntos por el Cambio": tono("#F08A24", "fuerza"),
  "La Libertad Avanza": tono("#4A2C6F", "fuerza"), "Izquierda": tono("#7A1F2B", "fuerza"), "Fuerzas provinciales": tono("#74ACDF", "fuerza"), "Otras fuerzas": tono("#98A2AE", "fuerza")};
const ESP_TXT = {"Peronismo": "el peronismo", "UCR y aliados": "la UCR y sus aliados", "PRO": "el PRO",
  "Cambiemos y Juntos por el Cambio": "Cambiemos y Juntos por el Cambio", "La Libertad Avanza": "La Libertad Avanza",
  "Izquierda": "la izquierda", "Fuerzas provinciales": "las fuerzas provinciales", "Otras fuerzas": "otras fuerzas"};
const CG = R.congreso;
/* ---------- legisladores con más años en el Congreso desde 1983 (etapa 28) ----------
   Los años de cada persona en cada cámara salen de 02_procesar.py (tabla anios_congreso, que se baja al dibujar la ficha). Sin provincia,
   las 15 personas con más años, y con una provincia, las 10 de esa provincia (cada persona va con la provincia por la que estuvo más años) */
const AC = R.anios_congreso, AC_K = {total: "anios_total", dip: "anios_diputados", sen: "anios_senado"};
const AC_CAM = {total: "", dip: " en Diputados", sen: " en el Senado"};
function textoAnios(filas, v, p) {
  const k = AC_K[v], [a, ...resto] = filas;
  if (!a) return `${NOMBRES[p]} no tuvo legisladores${AC_CAM[v]} desde 1983.`;
  const partes = d => v !== "total" ? "" : !(d.anios_senado > 0) ? ", todos en Diputados" : !(d.anios_diputados > 0) ? ", todos en el Senado"
    : `, ${n1(d.anios_diputados)} en Diputados y ${n1(d.anios_senado)} en el Senado`;
  // la cifra destacada ya dice los años de quien más sumó: sin provincia y con las dos cámaras, el texto empieza por el total de personas
  if (!p && v === "total") {
    const cam = !(a.anios_senado > 0) ? "todos sus años en Diputados" : !(a.anios_diputados > 0) ? "todos sus años en el Senado"
      : `${n1(a.anios_diputados)} años en Diputados y ${n1(a.anios_senado)} en el Senado`;
    const sig = resto.slice(0, 2).map(d => `${d.nombre} (${n1(d[k])})`);
    return `Desde 1983, ${n0(AC.personas)} personas ocuparon una banca en el Congreso nacional, ${n0(AC.dos_camaras)} de ellas en las dos cámaras, ` +
      `y ${AC.veinte} sumaron 20 años o más (${AC.veinte_siguen === 1 ? "una sigue" : `${AC.veinte_siguen} siguen`} en el cargo). ` +
      `El gráfico muestra a las 15 personas con más años. ${a.nombre} sumó ${cam}${a.sigue ? ", y sigue en el cargo" : ""}.` +
      (sig.length ? ` Le ${sig.length > 1 ? "siguen" : "sigue"} ${listaY(sig)}.` : "");
  }
  let t = (p ? `De ${NOMBRES[p]}, quien más años sumó${AC_CAM[v] || " en el Congreso"} desde 1983 es `
    : `Desde 1983, quien más años sumó${AC_CAM[v] || " en el Congreso nacional"} es `) + `${a.nombre}: ${n1(a[k])} años${partes(a)}${a.sigue ? ", y sigue en el cargo" : ""}.`;
  const sig = resto.slice(0, 2).map(d => `${d.nombre} (${n1(d[k])})`);
  if (sig.length) t += ` Le ${sig.length > 1 ? "siguen" : "sigue"} ${listaY(sig)}.`;
  if (!p && v === "total") t += ` En total, ${n0(AC.personas)} personas ocuparon una banca en ese tiempo, ${n0(AC.dos_camaras)} de ellas en las dos cámaras, ` +
    `y ${AC.veinte} sumaron 20 años o más (${AC.veinte_siguen === 1 ? "una sigue" : `${AC.veinte_siguen} siguen`} en el cargo).`;
  return t;
}
TX["anioscong"] = $t("anioscong").textContent = textoAnios(AC.top.map(d => ({nombre: d.nombre, anios_total: d.total, anios_diputados: d.dip,
  anios_senado: d.sen, sigue: d.sigue})), "total", "");


/* ---------- Dato por dato (etapa 33, hasta el 2 de enero de 2027 Laboratorio): piezas visuales grandes, como The Viz Lab de USAFacts ----------
   Cada pieza usa el mismo dibujo que su ficha, con un texto corto que sale del resumen. Se dibujan al entrar en pantalla (vistasL, al
   final) y se vuelven a dibujar al cambiar el ancho o la provincia, como las fichas */
/* ---------- ¿Cuáles son las montañas más altas de la Argentina? (f-cumbres, Naturaleza y ambiente) ----------
   Pedido del autor del 9 de noviembre de 2026, a partir de un mapa de curvas de nivel que se levanta en relieve. Arriba, el bloque de
   relieve de la cumbre elegida: un recuadro de 12 km de lado (datos/relieve/<id>.json, que arma scripts/cumbres_relieve.py) con una
   curva de nivel cada 100 metros (d3.contours). Las curvas se apilan como capas, cada una a su altura y de la más baja a la más alta,
   en un canvas 2D y sin bibliotecas nuevas: cada capa es un Path2D en coordenadas de la grilla que se dibuja con una transformación
   afín (giro, inclinación y altura), así un cuadro entero cuesta unos pocos milisegundos. La pared de cada capa son copias corridas
   hacia abajo, en un tono más oscuro. "Mapa" la ve desde arriba con el norte arriba y "Relieve" la inclina y la levanta (DUR_G, y sin
   movimiento con movimiento reducido). Se gira arrastrando de costado (arrastrar para arriba o para abajo sigue moviendo la página)
   o con las flechas, y al pasar el mouse o tocar dice la altura del modelo en ese punto. Los glaciares del Inventario Nacional van en
   celeste sobre cada capa (solo el lado argentino: el inventario no cubre Chile).
   Debajo, las 15 cumbres de la tabla del IGN en barras desde cero, que eligen la cumbre del bloque. La altura oficial es la del IGN:
   el modelo de elevación (SRTM) no reproduce exacta ninguna cumbre, y la nota da las dos.
   Todas las cumbres usan la misma escala, la misma exageración de la altura (1,5) y la misma base (3.000 metros), así se comparan. */
CU.tinte = d3.scaleLinear().domain([3000, 4500, 5500, 6400, 7000]).range(["#EADCB8", "#F1E7CF", "#F4EFE4", "#F6F9FC", "#FFFFFF"]).clamp(true);
const RELIEVE = /*RELIEVE*/{};   // id de cada cumbre -> huella de su archivo (la escribe 03)

// los textos de los gráficos de sus dos piezas que se dibujan acá (los pozos y los cruces): en inglés, scripts/en/partes/dato-por-dato.js
const LAB_TX = textosDe("dato-por-dato", {
  cortes: c => [`Hasta ${c[0]}`, `${c[0] + 1} a ${c[1]}`, `${c[1] + 1} a ${c[2]}`, `${c[2] + 1} a ${c[3]}`, `Desde ${c[3] + 1}`],
  nomProv: n => n,
  nombre: m => m.nombre,
  unidad: m => m.unidad,
  enAnio: a => `En ${a}`,
  grafico: (x, y, n, a0, a1) => `${y} y ${x.toLowerCase()} de ${n} jurisdicciones en ${a0} y en ${a1}`,
  tip: (d, x, y, fx, fy, a0, a1) => `<b>${d.nom}</b><br>${x}: ${fx(d.x0)} en ${a0} y ${fx(d.x1)} en ${a1}<br>${y}: ${fy(d.y0)} en ${a0} y ${fy(d.y1)} en ${a1}`,
  bajan: (bajaX, bajaY, n, x, ux, y, uy) => `La natalidad bajó en ${bajaX === n ? `las ${n}` : `${bajaX} de las ${n}`} jurisdicciones ` +
    `y la mortalidad infantil, en ${bajaY === n ? (bajaX === n ? "todas" : `las ${n}`) : `${bajaY} de las ${n}`}. ${x}: ${ux}. ${y}: ${uy}.`,
});
TX["lab-pozos"] = $t("lab-pozos").textContent = `Cada punto es uno de los ${n0(PG.map_n)} pozos no convencionales que produjeron petróleo o gas desde ${PG.map_ini}, ` +
  `con el color del año en que empezó a producir y más claro si no produjo en ${PG.map_mes}. Debajo, las áreas de concesión.`;
DIB["lab-pozos"] = conTablas("lab-pozos", ["pozos_no_convencionales", "areas_produccion"], a => {
  leyenda("lab-pozos-ley", LAB_TX.cortes(PG.map_cortes).map((lab, i) => ({lab, c: COL_POZOS[i]})));
  mapaPozos(G("lab-pozos"), {anim: a, vista: "cuenca"});
});
/* Las 24 año por año: cada jurisdicción es una línea que va de su natalidad y su mortalidad infantil del primer año con las dos series a las del
   último, con un punto vacío al principio y uno lleno al final. Es lo que Cruces anima año por año, en un solo dibujo */
const LAB_X = "natalidad", LAB_Y = "mortalidad_infantil", CRU_SR = R.cruces_series || {};
const LAB_A0 = Math.max(CRU_SR[LAB_X][0], CRU_SR[LAB_Y][0]), LAB_A1 = Math.min(CRU_SR[LAB_X][1], CRU_SR[LAB_Y][1]);
const CRU_META = Object.fromEntries(R.cruces.map(m => [m.id, m]));
TX["lab-cruces"] = $t("lab-cruces").textContent = `Cada línea es una jurisdicción: va de su natalidad y su mortalidad infantil en ${LAB_A0} a las de ${LAB_A1}. ` +
  `En Cruces se ven año por año, con este par de indicadores o con cualquier otro que tenga serie.`;
let SERIES_CRU = null;
const cargarSeriesCru = () => SERIES_CRU ? Promise.resolve(SERIES_CRU) : d3.csv(RAIZ + "datos/cruces_series.csv", d3.autoType).then(filas => {
  const s = {};
  filas.forEach(r => { const c = String(r.codigo_indec).padStart(2, "0"); ((s[r.id] ||= {})[c] ||= {})[r.anio] = r.valor; });
  return (SERIES_CRU = s);
});
DIB["lab-cruces"] = a => {
  const el = G("lab-cruces"); if (!el) return;
  if (!SERIES_CRU) { esperando(el); cargarSeriesCru().then(() => DIB["lab-cruces"](a)).catch(() => sinDatos(el, tr("No se pudieron cargar las series."))); return; }
  const v = (k, c, an) => SERIES_CRU[k]?.[c]?.[an] ?? null;
  const data = PROV.map(([c, nom]) => ({c, nom: LAB_TX.nomProv(nom), x0: v(LAB_X, c, LAB_A0), y0: v(LAB_Y, c, LAB_A0), x1: v(LAB_X, c, LAB_A1), y1: v(LAB_Y, c, LAB_A1)}))
    .filter(d => [d.x0, d.y0, d.x1, d.y1].every(x => x != null));
  const mx = CRU_META[LAB_X], my = CRU_META[LAB_Y], xLab = LAB_TX.nombre(mx), yLab = LAB_TX.nombre(my);
  $("lab-cruces-ley").innerHTML = `<span><i class="lab-ini"></i>${LAB_TX.enAnio(LAB_A0)}</span><span><i class="lab-fin"></i>${LAB_TX.enAnio(LAB_A1)}</span>`;
  trayectorias(el, {anim: a, data, xLab, yLab, fx: loc.format(`,.${mx.dec}f`), fy: loc.format(`,.${my.dec}f`), a0: LAB_A0, a1: LAB_A1});
  const bajaX = data.filter(d => d.x1 < d.x0).length, bajaY = data.filter(d => d.y1 < d.y0).length;
  el.insertAdjacentHTML("beforeend", `<p class="contexto-grafico">${LAB_TX.bajan(bajaX, bajaY, data.length, xLab, LAB_TX.unidad(mx), yLab, LAB_TX.unidad(my))}</p>`);
};
function trayectorias(el, cfg) {
  const angosto = el.clientWidth < 520, data = cfg.data;
  const C = lienzo(el, angosto ? 300 : 320, {t: 30, r: 14, b: 42, l: 40});
  const {svg, g, iw, ih} = C;
  svg.attr("aria-label", LAB_TX.grafico(cfg.xLab, cfg.yLab, data.length, cfg.a0, cfg.a1));
  const x = d3.scaleLinear().domain(d3.extent(data.flatMap(d => [d.x0, d.x1]))).nice().range([6, iw]);
  // como en Cruces, la escala va de punta a punta de los datos: no es una suma, así que no hace falta que empiece en cero
  const y = d3.scaleLinear().domain(d3.extent(data.flatMap(d => [d.y0, d.y1]))).nice().range([ih, 0]);
  g.append("g").attr("class", "grilla").call(d3.axisLeft(y).ticks(5).tickSize(-iw).tickFormat("")).call(e => e.select(".domain").remove());
  g.append("g").attr("class", "eje").call(d3.axisLeft(y).ticks(5).tickSize(0).tickPadding(6)).call(e => e.select(".domain").remove());
  g.append("g").attr("class", "eje").attr("transform", `translate(0,${ih})`).call(d3.axisBottom(x).ticks(angosto ? 4 : 6).tickSize(0).tickPadding(8))
    .call(e => e.select(".domain").remove());
  g.append("text").attr("class", "etq-suave").attr("x", iw).attr("y", ih + 36).attr("text-anchor", "end").text(cfg.xLab);
  g.append("text").attr("class", "etq-suave").attr("x", -34).attr("y", -16).text(cfg.yLab);
  // la provincia elegida, arriba y en el azul fuerte. Las demás, más claras
  const orden = [...data].sort((p, q) => (p.c === prov) - (q.c === prov));
  const col = d => d.c === prov ? css("--celeste-fuerte") : CELESTE_TENUE(), op = d => !NOMBRES[prov] || d.c === prov ? 1 : ATENUADO(.45);
  const lin = g.selectAll("line.tray").data(orden).join("line").attr("class", "tray").attr("x1", d => x(d.x0)).attr("y1", d => y(d.y0))
    .attr("x2", d => x(d.x1)).attr("y2", d => y(d.y1)).attr("stroke", col).attr("stroke-width", d => d.c === prov ? 2.4 : 1.4).attr("opacity", op);
  g.selectAll("circle.ini").data(orden).join("circle").attr("class", "ini").attr("cx", d => x(d.x0)).attr("cy", d => y(d.y0)).attr("r", 2.6)
    .attr("fill", tono("#fff", "fondo")).attr("stroke", col).attr("stroke-width", 1.2).attr("opacity", op);
  const fin = g.selectAll("circle.fin").data(orden).join("circle").attr("class", "fin").attr("cx", d => x(d.x1)).attr("cy", d => y(d.y1)).attr("r", 4.2)
    .attr("fill", col).attr("stroke", tono("#fff", "fondo")).attr("opacity", op);
  if (NOMBRES[prov]) {
    const d = data.find(d => d.c === prov);
    if (d) g.append("text").attr("class", "etq-fuerte").attr("x", x(d.x1) + (x(d.x1) > iw * .7 ? -8 : 8)).attr("y", y(d.y1) + 4)
      .attr("text-anchor", x(d.x1) > iw * .7 ? "end" : "start").text(d.nom);
  }
  // con movimiento, cada línea crece desde el primer año y su punto lleno viaja con ella
  if (cfg.anim) {
    lin.attr("x2", d => x(d.x0)).attr("y2", d => y(d.y0)).transition().delay(escalon).duration(DUR_G).ease(EASE).attr("x2", d => x(d.x1)).attr("y2", d => y(d.y1));
    fin.attr("cx", d => x(d.x0)).attr("cy", d => y(d.y0)).transition().delay(escalon).duration(DUR_G).ease(EASE).attr("cx", d => x(d.x1)).attr("cy", d => y(d.y1));
  }
  const tip = d => LAB_TX.tip(d, cfg.xLab, cfg.yLab, cfg.fx, cfg.fy, cfg.a0, cfg.a1);
  const dl = d3.Delaunay.from(data, d => x(d.x1), d => y(d.y1));
  const ver = ev => {
    const [sx, sy] = d3.pointer(ev, g.node()), [ex, ey] = d3.pointer(ev, el), d = data[dl.find(sx, sy)];
    if (d && Math.hypot(x(d.x1) - sx, y(d.y1) - sy) < 16) return mostrarTip(el, tip(d), ex, ey);
    ocultarTip();
  };
  svg.append("rect").attr("width", C.w).attr("height", C.h).attr("fill", "transparent").style("touch-action", "pan-y")
    .on("pointermove", ver).on("pointerdown", ver).on("pointerleave", ocultarSiMouse);
}
/* ---------- La Corte Suprema (etapa 33): pieza de Dato por dato con página propia ----------
   Está en scripts/partes/corte.js (plan técnico, fase 5): la piden dato-por-dato.html (la pieza lab-corte) y corte-suprema.html (la nota
   #l-corte), y datina.js la corre acá. Usa mayus, que queda abajo en el núcleo: solo la lee al pasar el mouse por un juez */
parte("corte");  // la Corte Suprema, en Dato por dato y en su página: scripts/partes/corte.js


// de las votaciones: la fecha larga la usa también el calendario, y la mayúscula inicial, la Corte (scripts/partes/corte.js)
const fechaLarga = f => `${+f.slice(8, 10)} de ${MESES[+f.slice(5, 7) - 1]} de ${f.slice(0, 4)}`;
const mayus = t => t.charAt(0).toUpperCase() + t.slice(1);
/* ---------- cómo votaron el presupuesto los legisladores de fuera del bloque oficialista (etapa 28) ----------
   Votación en general de cada presupuesto en cada cámara (datos/manual/presupuestos.csv). Las barras reparten a todos los legisladores de fuera
   del bloque oficialista entre a favor, en contra, abstención y ausente: las ausencias cuentan */
const PV = R.presupuesto;
// años seguidos como un tramo: "1998 a 2000, 2003, 2004 y 2007"
const tramosAnios = xs => lista(xs.reduce((acc, a) => { const u = acc[acc.length - 1]; if (u && a === u[1] + 1) u[1] = a; else acc.push([a, a]); return acc; }, [])
  .flatMap(([a, b]) => b - a >= 2 ? [`${a} a ${b}`] : b > a ? [String(a), String(b)] : [String(a)]));
function textoPresupuesto(cam) {
  const r = PV[cam === "Diputados" ? "dip" : "sen"];
  let t = `Hay acta de la votación en general de ${r.n} presupuestos ${cam === "Diputados" ? "en Diputados" : "en el Senado"} entre ${r.desde} y ${r.hasta}. ` +
    `En esas votaciones, la parte de los legisladores de fuera del bloque oficialista que votó a favor fue de ${pct(r.min.v)} a ${pct(r.max.v)}. ` +
    `La más alta fue la del presupuesto ${r.max.anio}, con el gobierno de ${r.max.pres}, y la más baja, la del presupuesto ${r.min.anio}, con el gobierno de ${r.min.pres}.`;
  r.rechazados.forEach(x => { t += ` El presupuesto ${x.anio} fue rechazado el ${fechaLarga(x.fecha)}, con ${x.si} votos a favor y ${x.no} en contra.`; });
  t += ` En el de ${r.ult.anio}, votado el ${fechaLarga(r.ult.fecha)}, votó a favor el ${pct(r.ult.v)} de los legisladores de fuera del bloque oficialista.`;
  // los años sin votación en general en las actas, desde los datos
  const con = new Set(T.presupuesto_votos.filter(d => d.camara === cam).map(d => d.ejercicio));
  const faltan = d3.range(r.desde, r.hasta + 1).filter(a => !con.has(a));
  return t + (faltan.length ? ` No figuran los presupuestos ${tramosAnios(faltan)}, que no tienen una votación en general en las actas de la fuente.` : "");
}
TX["presupuesto"] = $t("presupuesto").textContent = textoPresupuesto("Diputados");

/* ---------- por qué: dispersión simple entre dos variables provinciales ---------- */
function dispersion(el, cfg) {
  const data = enNombres(cfg.data).filter(d => d[cfg.x] != null && d[cfg.y] != null), angosto = el.clientWidth < 520;
  const C = lienzo(el, angosto ? 320 : 380, {t:34, r:16, b:44, l:46});
  const {g, iw, ih} = C;
  const x = d3.scaleLinear().domain(d3.extent(data, d => d[cfg.x])).nice().range([8, iw]);
  const y = d3.scaleLinear().domain(cfg.yAuto ? d3.extent(data, d => d[cfg.y]) : [0, d3.max(data, d => d[cfg.y])]).nice().range([ih, 0]);
  g.append("g").attr("class","grilla").call(d3.axisLeft(y).ticks(5).tickSize(-iw).tickFormat("")).call(a => a.select(".domain").remove());
  const fx = cfg.fx || (v => v + "%"), fy = cfg.fy || (v => v + "%"), vx = cfg.vx || pct, vy = cfg.vy || pct;
  g.append("g").attr("class","eje").call(d3.axisLeft(y).ticks(5).tickSize(0).tickPadding(6).tickFormat(fy)).call(a => a.select(".domain").remove());
  g.append("g").attr("class","eje").attr("transform",`translate(0,${ih})`).call(d3.axisBottom(x).ticks(angosto ? 4 : 6).tickSize(0).tickPadding(8).tickFormat(fx)).call(a => a.select(".domain").remove());
  g.append("text").attr("class","etq-suave").attr("x", iw).attr("y", ih + 38).attr("text-anchor","end").text(cfg.xLab);
  g.append("text").attr("class","etq-suave").attr("x", -40).attr("y", -20).text(cfg.yLab);
  // recta de mínimos cuadrados, solo como guía visual
  const mx = d3.mean(data, d => d[cfg.x]), my = d3.mean(data, d => d[cfg.y]);
  const b = d3.sum(data, d => (d[cfg.x] - mx) * (d[cfg.y] - my)) / d3.sum(data, d => (d[cfg.x] - mx) ** 2), a0 = my - b * mx;
  const [x0, x1] = x.domain();
  g.append("line").attr("x1", x(x0)).attr("x2", x(x1)).attr("y1", y(a0 + b * x0)).attr("y2", y(a0 + b * x1)).attr("stroke", css("--muted")).attr("stroke-dasharray","4 4");
  const orden = [...data].sort((p, q) => q[cfg.y] - p[cfg.y]);
  const etiq = new Set([...orden.slice(0, 3), ...orden.slice(-3)].map(d => d.codigo_indec).concat(prov ? [prov] : [], cfg.marcar || []));
  const pt = g.selectAll("circle").data(data).join("circle").attr("cx", d => x(d[cfg.x])).attr("cy", d => y(d[cfg.y])).attr("r", 5.5)
    .attr("fill", d => d.codigo_indec === prov ? css("--celeste-fuerte") : css("--celeste")).attr("stroke", tono("#fff", "fondo"));
  // etiquetas sin superponerse: la provincia elegida primero, después las que nombra el texto (marcar) y por último las de los extremos.
  // Cada nombre se mide ya puesto y se saca si pisa a otro (hasta octubre de 2026 se comparaban solo los puntos, y dos nombres que crecían
  // uno hacia el otro, como el de un punto de la derecha y el de uno del medio, se pisaban)
  const marcados = new Set(cfg.marcar || []), prio = d => d.codigo_indec === prov ? 2 : marcados.has(d.codigo_indec) ? 1 : 0, cajas = [];
  data.filter(d => etiq.has(d.codigo_indec)).sort((p, q) => prio(q) - prio(p)).forEach(d => {
    const px = x(d[cfg.x]), der = px > iw * .8;
    const t = g.append("text").attr("class", d.codigo_indec === prov ? "etq-fuerte lab" : "etq lab").attr("x", px + (der ? -8 : 8))
      .attr("text-anchor", der ? "end" : "start").attr("y", y(d[cfg.y]) + 4).text(angosto && d.corto ? d.corto : d.territorio);
    const c = t.node().getBBox();
    if (cajas.some(o => c.x < o.x + o.width + 6 && o.x < c.x + c.width + 6 && c.y < o.y + o.height && o.y < c.y + c.height)) t.remove();
    else cajas.push(c);
  });
  if (cfg.anim) pt.attr("r", 0).transition().delay(escalon).duration(DUR_G).attr("r", 5.5);
  pt.on("pointerenter", (ev, d) => mostrarTip(el, `<b>${d.territorio}</b><br>${cfg.xLab}: ${vx(d[cfg.x])}<br>${cfg.yLab}: ${vy(d[cfg.y])}`, 46 + x(d[cfg.x]), 34 + y(d[cfg.y])))
    .on("pointerleave", ocultarSiMouse);
}
const AN = R.ado_nse, MC = R.mi_causas;
$("adonse-sel").innerHTML = AN.indicadores.map(i => `<option value="${i.k}">${IDIOMA === "en" ? EN.val(i.lab) : i.lab}</option>`).join("");
MED.adonse = AN.indicadores[0].k;
$("adonse-sel").addEventListener("change", ev => { MED.adonse = ev.target.value; cambiarVista("adonse"); });
// causas de muerte por provincia (etapa 40): todas las causas y cada grupo, con la tasa ajustada por edad y la línea del país
$("cm-sel").innerHTML = `<option value="total">${tr("Todas las causas")}</option>` +
  CM.grupos.map(g => `<option value="${g.k}">${IDIOMA === "en" ? EN.val(g.lab) : g.lab}</option>`).join("");
MED["causas-muerte"] = "total";
$("cm-sel").addEventListener("change", ev => { MED["causas-muerte"] = ev.target.value; cambiarVista("causas-muerte"); });

/* ---------- sector externo (etapa 41) ----------
   El comercio exterior y las reservas (externo.html) están en scripts/partes/externo.js (plan técnico, fase 5): solo esa página la pide, y
   datina.js la corre acá. Quedan en datina.js los nombres que leen también los textos (TX, LEAD), las cifras destacadas, la lupa y "En cifras"
   en todas las páginas: SX, SQ, VK, SQ_RUB, SQ_USO, BZ_Y, BZ_S, BZ_P, BCR_PF y BCR_INI */
parte("externo");  // el comercio exterior y las reservas: scripts/partes/externo.js
/* Ingresos por aglomerado (etapa 43, pregunta abierta al autor desde la etapa 27): la mediana del ingreso por persona del hogar o la del
   trabajo en cada uno de los 32 aglomerados de la EPH, con la línea de los 31 aglomerados. Una provincia puede tener varios aglomerados
   (Buenos Aires tiene cinco): se resaltan todos y el gráfico se redibuja al cambiar de provincia. Los montos van redondeados al millar,
   porque las respuestas de la encuesta se redondean y más precisión no diría nada */
const IA = R.ingresos_aglomerados;
const IA_CORTO = {"Ciudad de Buenos Aires": "CABA", "Comodoro Rivadavia-Rada Tilly": "Comodoro Rivadavia", "Viedma-Carmen de Patagones": "Viedma-Patagones",
  "San Nicolás-Villa Constitución": "San Nicolás-V. Const.", "Gran Tucumán-Tafí Viejo": "Gran Tucumán", "Santiago del Estero-La Banda": "Santiago-La Banda"};
MED["dengue-temp"] = DG.juntas;
// el nombre de las temporadas juntas en el selector del dengue (en inglés, EN.f.dgJuntas)
const dgJuntas = () => IDIOMA === "en" ? EN.f.dgJuntas() : `De la ${DG.prov_desde} a la ${DG.temp}, juntas`;
$("dg-sel").innerHTML = [[DG.juntas, dgJuntas()], ...[...DG.temps_prov].reverse().map(t => [t, t])]
  .map(([v, l]) => `<option value="${v}">${l}</option>`).join("");
$("ant-pais").addEventListener("change", ev => { MED["ant-pais"] = ev.target.value; cambiarVista("ant-mapa"); });
$("ant-base").addEventListener("change", ev => { MED["ant-temperatura"] = ev.target.value; cambiarVista("ant-temperatura"); });
$("dg-sel").addEventListener("change", ev => { MED["dengue-temp"] = ev.target.value; cambiarVista("dengue"); });
// la región del IPC con más detalle: la de la provincia elegida, o el Gran Buenos Aires
MED["ipc-reg"] = (REG_IPC[prov] || ["gba"])[0];
$("ipd-sel").value = MED["ipc-reg"];
$("ipd-sel").addEventListener("change", ev => { MED["ipc-reg"] = ev.target.value; cambiarVista("inflacion-rubros"); });
/* Variables principales del BCRA (etapa 41). Cada serie va completa, desde que empieza, y cada tipo tiene sus vistas, con lo que 02_procesar.py
   calcula para descontar la inflación (pedido del autor del 11 de octubre de 2026: "usá tu criterio económico y econométrico para deflactar"):
   - montos en pesos: en pesos de cada mes (escala logarítmica), sin la inflación (IPC del INDEC) y en % del PBI
   - dólar: en pesos de cada mes (logarítmica) y a precios de hoy, descontada la inflación de los dos países
   - tasas: la nominal y la real a 30 días, contra la inflación del mes siguiente
   - variación del M2: junto a la inflación de los mismos doce meses, o descontada
   - índices de actualización y tasas para juicios: el valor (logarítmica) y la variación en doce meses contra la inflación
   - inflación esperada: junto a la que hubo después */
const BV = SX.bcra;
const bcrVar = () => BV.variables.find(x => String(x.id) === MED["bcra-id"]) || BV.variables[0];
// los valores ínfimos de las series desde 1940 vienen también como logaritmo, porque con cuatro decimales serían cero
const bcrValor = r => r.log10_valor != null ? 10 ** r.log10_valor : r.valor;
// (en inglés, los grupos y los nombres de las variables salen de "valores" de scripts/en/textos.json)
const bvTx = s => IDIOMA === "en" ? EN.val(s) : s;
$("bcra-sel").innerHTML = d3.groups(BV.variables, x => x.g).map(([g, vs]) => `<optgroup label="${bvTx(g)}">${vs.map(x => `<option value="${x.id}">${bvTx(x.n)}</option>`).join("")}</optgroup>`).join("");
MED["bcra-id"] = String(BV.variables[0].id);
MED["bcra-m"] = "nominal";
$("bcra-sel").addEventListener("change", ev => { MED["bcra-id"] = ev.target.value; cambiarVista("bcra"); });
$("bcra-conm").addEventListener("click", ev => {
  const b = ev.target.closest("button[data-m]");
  if (!b || b.dataset.m === MED["bcra-m"]) return;
  MED["bcra-m"] = b.dataset.m;
  cambiarVista("bcra");
});

// de las transferencias: lo que leen también "En cifras" y el minigráfico de los ATN
const TRR = R.transferencias;
// una sola escala en todos los textos de transferencias (PENDIENTES.md, Estado 15): antes un mismo párrafo mezclaba "1,8 billones" y "209 mil millones"
const milM = v => `${v >= 10 ? n0(v) : n1(v)} mil millones`;

// de los presidentes: lo que lee también "En cifras"
const PRR = R.presidentes;
parte("politica");  // Instituciones políticas, con las transferencias: scripts/partes/politica.js
/* Los textos y los gráficos de cada sección (plan técnico, fase 5, 25 de noviembre de 2026): lo que usa una sola página (sus entradas de
   DIB, MED y TABLA_PROPIA, las notas de TX que no lee la lupa y los nombres que solo usan ellas) está en scripts/partes/<página>.js, que
   pide solo esa página. Corren acá, después de todos los gráficos del núcleo y antes de cambiarVista, de la comparación con la OCDE (que
   envuelve algunos de esos gráficos) y del primer dibujo. Las de Sector externo e Instituciones políticas suman lo suyo al comienzo de su
   propia parte, que corre más arriba */
parte("energia");  // Energía: scripts/partes/energia.js
parte("petroleo");  // Petróleo y gas: scripts/partes/petroleo.js
parte("movilidad");  // Movilidad: scripts/partes/movilidad.js
parte("naturaleza");  // Naturaleza: scripts/partes/naturaleza.js
parte("poblacion");  // Población: scripts/partes/poblacion.js
parte("migraciones");  // Migraciones: scripts/partes/migraciones.js
parte("salud");  // Salud: scripts/partes/salud.js
parte("educacion");  // Educación: scripts/partes/educacion.js
parte("pobreza");  // Pobreza: scripts/partes/pobreza.js
parte("trabajo");  // Trabajo: scripts/partes/trabajo.js
parte("economia");  // Economía: scripts/partes/economia.js
parte("empresas");  // Empresas: scripts/partes/empresas.js
parte("construccion");  // Construcción: scripts/partes/construccion.js
parte("gobierno");  // Gobierno: scripts/partes/gobierno.js
parte("turismo");  // Turismo: scripts/partes/turismo.js
parte("deportes");  // Deportes: scripts/partes/deportes.js
parte("justicia");  // Justicia: scripts/partes/justicia.js
parte("seguridad");  // Seguridad: scripts/partes/seguridad.js
parte("curiosidades");  // Curiosidades: scripts/partes/curiosidades.js
// en inglés, cada texto de la página (data-t) tiene que haber pasado por el inglés: si no, queda el castellano y la página frena
// los párrafos que escribe solo un dibujo (sin TX, como el de madres adolescentes) pasan por los textos de su parte (TXP), que controla EN.textos
if (IDIOMA === "en") EN.cubierto("TX", [...document.querySelectorAll("[data-t]")].map(el => el.dataset.t).filter(k => TX[k] != null));
/* Cambio de vista de un gráfico (botones OCDE, selectores y conmutadores de cada ficha): no se repite la animación de entrada.
   El gráfico se redibuja quieto y la versión nueva funde sobre la anterior (200 ms), con una transición de vista del navegador.
   Donde no hay soporte, o con movimiento reducido, cambia de una vez. La transición de valores llega en la etapa 6. */
const VT_TIPOS = typeof ViewTransition !== "undefined" && "types" in ViewTransition.prototype;
function cambiarVista(g, dibujar = () => DIB[g](false)) {
  const el = G(g);
  if (!el || REDUCIR || !VT_TIPOS || document.hidden) return dibujar();
  el.style.viewTransitionName = "grafico";
  const t = document.startViewTransition({update: dibujar, types: ["grafico"]});
  // si otra vista empieza antes de que termine esta (dos toques seguidos), el navegador la saltea: no es un error
  t.ready.catch(() => {});
  t.finished.finally(() => { el.style.viewTransitionName = ""; });
}
/* Al cambiar de provincia (etapa 6), según qué cambia en cada lugar:
   - solo el resaltado: el color pasa de una provincia a la otra en 200 ms (resaltar() de cada gráfico, sin redibujar);
   - los valores: la pirámide de población y los puntos del perfil provincial viajan de unos a otros en 300 ms;
   - lo demás que está en pantalla (gráficos cuyos datos o rótulos cambian, "En cifras", provincias parecidas) funde sobre
     lo anterior en 200 ms, con una transición de vista en la que la página queda quieta. Cada pieza lleva un nombre propio.
   Lo que está fuera de la pantalla se redibuja de una vez. Con movimiento reducido quedan solo los cambios de color. */
const SE_MUEVEN = new Set(["piramide"]);
const enPantalla = el => { const r = el.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < innerHeight; };
function repintarProv() {
  const vistos = Object.keys(DIB).map(k => [k, G(k)]).filter(([, el]) => el && el.closest(".visto"));
  vistos.forEach(([, el]) => el.resaltar?.());
  const redibujan = vistos.filter(([, el]) => !el.resaltar);
  const cambiar = () => { redibujan.forEach(([k]) => DIB[k](false)); PERFIL_PROV.pintar(true); tablaAreas(); alCambiarProv.forEach(f => f()); };
  if (REDUCIR || !VT_TIPOS || document.hidden) return cambiar();
  // "En cifras" se arma de nuevo: su lugar se busca antes y después del cambio
  const lugares = [...redibujan.filter(([k]) => !SE_MUEVEN.has(k)).map(([, el]) => () => el),
    () => document.querySelector(".en-cifras"), () => document.getElementById("prov-destaca")];
  const nombrar = () => lugares.forEach((l, i) => { const el = l(); if (el && enPantalla(el)) el.style.viewTransitionName = `cambio-${i}`; });
  nombrar();
  const t = document.startViewTransition({update: () => { cambiar(); nombrar(); }, types: ["provincia"]});
  t.ready.catch(() => {});
  t.finished.finally(() => lugares.forEach(l => { const el = l(); if (el) el.style.viewTransitionName = ""; }));
}
// Solo se redibujan los gráficos de tarjetas que ya entraron en pantalla: el resto se dibuja al llegar
function dibujarTodo() { Object.keys(DIB).forEach(k => { const el = G(k); if (el && el.closest(".visto")) DIB[k](false); }); }

$("ar-sel").addEventListener("change", ev => { MED.arArea = ev.target.value; cambiarVista("areas-hidro"); });
document.querySelectorAll(".selector-ficha select[data-g]").forEach(sel => sel.addEventListener("change", () => {
  // data-dib: el gráfico que se vuelve a dibujar, si una ficha tiene más de un filtro (Deportes, 18 de diciembre de 2026), como en los conmutadores
  MED[sel.dataset.g] = sel.value; cambiarVista(sel.dataset.dib || sel.dataset.g);
}));

/* ---------- la OCDE dentro de cada gráfico, al estilo de las páginas de país del Banco Mundial ----------
   Si la unidad coincide, el promedio OCDE es una línea violeta en el mismo gráfico (nacimientos, mortalidad infantil,
   esperanza de vida, áreas protegidas y PISA). Si no, el gráfico suma botones que lo redibujan con la Argentina y la OCDE.
   Desde el 28 de octubre de 2026 (plan de mejora, D6) los botones van solo donde la comparación mide lo mismo que pregunta la ficha.
   Salieron los que contestaban otra pregunta: la finalización de la secundaria (la ficha pregunta cuántos van), la tasa de empleo (la
   ficha mide el empleo privado registrado), el índice de Gini (desigualdad, no pobreza), el uso de internet (la ficha cuenta accesos
   fijos en los hogares), la electricidad por habitante (la ficha mide cuánto creció la demanda), el crédito a los hogares (la ficha mide
   los créditos hipotecarios nuevos) y la generación eólica y solar (la ficha mide potencia instalada). La desocupación pasó de la ficha
   del empleo a la de la desocupación. Los datos se siguen bajando y quedan en ocde_comparacion.csv, como el CO₂ y el gasto en salud */
const OCDE_VISTA = {  // ficha: [gráfico, nombre de la vista propia, indicadores OCDE]
  "f-nacimientos": ["nacimientos", "Nacimientos", ["fecundidad"]],
  "f-adolescentes": ["adolescentes", "Por provincia", ["fecundidad_adolescente"]],
  "f-suicidio": ["suicidio", "Registro del SNIC", ["suicidio"]],
  "f-muertes": ["muertes", "Cantidad por año", ["homicidios", "viales"]],
  "f-desocupacion": ["desocupacion", "EPH, 31 aglomerados", ["desocupacion"]],
  "f-pobreza": ["pobreza", "Pobreza e indigencia", ["pobreza_relativa"]],
  "f-receptivo": ["receptivo", "Turistas por año", ["turistas"]],
  "f-pesca": ["pesca", "Por especie", ["pesca"]],
};
const OCDE_BOTON = {fecundidad: "Hijos por mujer", fecundidad_adolescente: "Nacimientos cada 1.000 adolescentes",
  suicidio: "Tasa estimada por la OMS", homicidios: "Tasa de homicidios", viales: "Tasa de muertes viales",
  desocupacion: "Tasa de desocupación", pobreza_relativa: "Pobreza relativa", turistas: "Turistas cada 100 habitantes", pesca: "Pesca por habitante"};
// las que miden lo mismo que el resto de la ficha, con otra fuente: la nota no dice "No es la misma medida"
const OCDE_MISMA = new Set(["desocupacion"]);
const OCDE_Y0 = {esperanza_vida: 65};
const OCDE_NOTA = {
  pobreza_relativa: "Es la pobreza relativa que usa la OCDE, distinta de la pobreza por canastas del INDEC. En la Argentina el Banco Mundial la calcula con la EPH, que cubre solo los aglomerados urbanos.",
  desocupacion: "La Organización Internacional del Trabajo la estima con un modelo para comparar países, para todo el país y no solo para los 31 aglomerados de la EPH, así que puede diferir de la del INDEC.",
  turistas: `Son las llegadas de turistas internacionales divididas por la población de cada país. El Banco Mundial no publica esta serie después de ${OC.turistas.anio}.`,
  pesca: "Suma la pesca marítima y la continental, y la divide por la población de cada país.",
  suicidio: "Son estimaciones de la OMS, distintas de los registros del SNIC y de la DEIS que usa esta sección.",
  protegida: "Mide la superficie terrestre dentro de áreas protegidas sin contar dos veces las superposiciones, por eso difiere de la cifra nacional de esta ficha.",
};
const fOC = k => loc.format(`,.${OC[k].dec}f`);
// un dato de la OCDE con más de tres años lleva una marca visible (en el botón y arriba de la nota)
const ANIO_DATOS = +R.actualizado.slice(-4), ocdeViejo = k => OC[k].anio < ANIO_DATOS - 3;
// "de la División de Población...", "del Grupo Interinstitucional...": el organismo que estima cada serie, con su artículo
const deOrganismo = t => (/^(Grupo|Banco|Programa|Fondo|Sistema|Instituto)\b/.test(t) ? "del " : /^(ONU|Ember)\b/.test(t) ? "de " : "de la ") + t;
const conUnidad = (k, v) => OC[k].unidad.startsWith("%") ? sin0(fOC(k)(v)) + OC[k].unidad : `${fOC(k)(v)} ${OC[k].unidad}`;
function textoOCDE(k) {
  if (IDIOMA === "en") return EN.f.ocdeTexto(k, OC[k], fOC(k), conUnidad(k, OC[k].arg), ocdeViejo(k));
  const o = OC[k], f = fOC(k);
  const med = Math.abs(o.ocde - o.mediana) > Math.abs(o.mediana) * .25
    ? ` La mediana fue ${f(o.mediana)}: unos pocos países con valores extremos mueven el promedio.` : "";
  const alto = o.mas_alto === 0 ? `Ninguno de esos ${o.n} países tenía un valor más alto que la Argentina.`
    : o.mas_alto === o.n ? `Los ${o.n} países tenían un valor más alto que la Argentina.`
    : `${o.mas_alto} de esos ${o.n} países tenían un valor más alto que la Argentina.`;
  return `Según la estimación ${deOrganismo(o.origen)} para ${o.anio}, ${o.frase} fue de ${conUnidad(k, o.arg)} en la Argentina y de ${f(o.ocde)} en el promedio simple de los ${o.n} países de la OCDE con dato.${med} ${alto} En ${o.ini}, la Argentina tenía ${f(o.arg_ini)} y el promedio de la OCDE, ${f(o.ocde_ini)}.` +
    (ocdeViejo(k) ? ` Es el último año con dato para esta comparación.` : "");
}
/* Notas metodológicas: van en "Sobre los datos", un ícono de información en el pie de la ficha que abre un cuadro con ellas.
   La fuente sigue a la vista en el pie. Quedan a la vista las notas de las herramientas (advertencias estadísticas)
   y las de suicidio (el SNIC es un registro policial). */
const NOTA_A_LA_VISTA = new Set(["f-muertes", "f-suicidio", "f-suicidio-prov", "f-edad"]);
const ICONO_INFO = `<svg class="ico" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="8.2"/><path d="M10 9v5M10 6.2v.1"/></svg>`;
document.querySelectorAll(".tema:not(.herramienta) > article.ficha").forEach(f => {
  const notas = f.querySelectorAll(":scope > .nota");
  if (!notas.length || NOTA_A_LA_VISTA.has(f.id)) return;
  const d = document.createElement("details"); d.className = "sobre";
  d.innerHTML = `<summary>${ICONO_INFO}<span>${tr("Sobre los datos")}</span></summary><div class="sobre-panel"></div>`;
  d.lastElementChild.append(...notas);
  f.querySelector(".pie").prepend(d);
  // el cuadro se abre arriba del pie, desde el ícono
  d.addEventListener("toggle", () => {
    if (!d.open) return;
    const pie = d.closest(".pie");
    d.lastElementChild.style.bottom = `${f.getBoundingClientRect().bottom - pie.getBoundingClientRect().top + 8}px`;
    document.querySelectorAll(".sobre[open]").forEach(o => { if (o !== d) o.open = false; });
  });
});
// se cierra con Escape o tocando afuera, igual que el menú "Compartir y descargar" del pie (D6)
document.addEventListener("keydown", ev => {
  const d = ev.key === "Escape" && document.querySelector(".sobre[open], .compartir[open]");
  if (d) { d.open = false; d.querySelector("summary").focus(); }
});
document.addEventListener("pointerdown", ev => document.querySelectorAll(".sobre[open], .compartir[open]").forEach(d => { if (!d.contains(ev.target)) d.open = false; }));
// con el teclado, salir del menú con Tab lo cierra
document.addEventListener("focusin", ev => document.querySelectorAll(".compartir[open]").forEach(d => { if (!d.contains(ev.target)) d.open = false; }));
document.addEventListener("toggle", ev => {
  const d = ev.target;
  if (d.classList?.contains("compartir") && d.open) document.querySelectorAll(".sobre[open], .compartir[open]").forEach(o => { if (o !== d) o.open = false; });
}, true);

const VISTA = {};
Object.entries(OCDE_VISTA).forEach(([id, [g, propio, ks]]) => {
  const art = document.getElementById(id), graf = G(g); if (!art || !graf) return;
  VISTA[g] = null;
  // la línea que explica los colores (etapa 16) queda entre los botones y el gráfico
  const ancla = graf.previousElementSibling?.classList.contains("clave-color") ? graf.previousElementSibling : graf;
  ancla.insertAdjacentHTML("beforebegin", `<div class="ocde-conm" role="group" aria-label="${tr("Qué muestra el gráfico")}">` +
    `<button type="button" class="boton chico propio" aria-pressed="true">${IDIOMA === "en" ? EN.ocde(id).propio : propio}</button>` +
    ks.map(k => `<button type="button" class="boton chico${ocdeViejo(k) ? " viejo" : ""}" data-k="${k}" aria-pressed="false">${IDIOMA === "en" ? EN.ocde(k).boton : "OCDE: " + OCDE_BOTON[k]}, ${OC[k].anio}</button>`).join("") + `</div>`);
  graf.insertAdjacentHTML("afterend", `<p class="nota ocde-nota" hidden></p>`);
  const conm = ancla.previousElementSibling, nota = graf.nextElementSibling, lead = art.querySelector(".lead");
  const propios = [...art.querySelectorAll(".sobre, .nota:not(.ocde-nota), .selector-ficha, .conmutador:not(.pestanas), .aviso-serie, .clave-color, .pol-ley")];
  conm.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
    if (VISTA[g] === (b.dataset.k || null)) return;
    VISTA[g] = b.dataset.k || null;
    conm.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
    cambiarVista(g);
  }));
  const orig = DIB[g];
  DIB[g] = a => {
    const k = VISTA[g];
    if (!k) {
      if (lead && lead.dataset.propio != null) { lead.textContent = lead.dataset.propio; delete lead.dataset.propio; }
      propios.forEach(e => e.style.display = ""); nota.hidden = true;
      return orig(a);
    }
    // si la tabla de la OCDE no llega, el gráfico lo dice en lugar de quedar con el anterior (estabilización, P2-18)
    if (!T.ocde_comparacion) { d3.csv(RAIZ + "datos/ocde_comparacion.csv", d3.autoType).then(f => { T.ocde_comparacion = f; DIB[g](a); },
      () => { const el = G(g); if (el) sinDatos(el, tr("No se pudo cargar la comparación con la OCDE.")); }); return; }
    const o = OC[k];
    if (lead) { if (lead.dataset.propio == null) lead.dataset.propio = lead.textContent; lead.textContent = textoOCDE(k); }
    propios.forEach(e => e.style.display = "none"); nota.hidden = false;
    nota.innerHTML = IDIOMA === "en" ? EN.f.ocdeNota(k, o, ocdeViejo(k), OCDE_MISMA.has(k), RAIZ) : (ocdeViejo(k) ? `<strong class="ocde-aviso">Dato de ${o.anio}: tiene más de tres años.</strong> ` : "") + (OCDE_MISMA.has(k) ? `Es la misma medida que la del resto de la ficha, ${o.frase}, en ${o.unidad}. ` : `No es la misma medida que la del resto de la ficha: muestra ${o.frase}${o.unidad.startsWith("por ") ? " " : ", en "}${o.unidad}. `) + `${OCDE_NOTA[k] ? OCDE_NOTA[k] + " " : ""}La línea <span class="ocde-marca">OCDE</span> es el promedio simple de los países miembros con dato ese año. La franja violeta clara va del percentil 25 al 75: ahí está la mitad central de los países. ` +
      `Fuente: ${o.fuente || `Banco Mundial, Indicadores del Desarrollo Mundial (serie ${o.serie}), con datos de ${o.origen}`}. Son estimaciones armonizadas para comparar países y pueden diferir de las cifras nacionales de esta ficha. <a href="${RAIZ}datos/ocde_comparacion.csv" download>Descargar la comparación (CSV)</a>`;
    lineas(graf, {anim: a, data: T.ocde_comparacion.filter(d => d.indicador === k), x: "anio", y0: OCDE_Y0[k] ?? 0,
      vf: fOC(k), yf: v => loc.format(",")(v), banda: {lo: "ocde_p25", hi: "ocde_p75", lab: tr("Mitad central OCDE"), c: css("--ocde-suave")},
      series: [{k: "argentina", lab: "Argentina", c: NAR, w: 3}, {k: "ocde_promedio", lab: tr("OCDE"), c: css("--ocde"), w: 2.6}]});
  };
});

/* ---------- cruces: explorador de indicadores provinciales ----------
   Dispersión con recta de regresión, matriz de correlaciones y regresión múltiple.
   Inspirado en los exploradores regionales de la OCDE, Eurostat, Gapminder y el Atlas de Desarrollo Humano de Brasil.
   Todas las cuentas se hacen en el navegador. */
// los textos de Cruces, en un solo lugar: scripts/en/partes/cruces.js los reemplaza en inglés, con las mismas claves. Los valores llegan ya escritos (con
// su formato), y la fuerza de una relación sale siempre de fuerza(). "meta" da el nombre, la unidad, el tema, el período y la fuente de un indicador
const CRUCES_TX = textosDe("cruces", {
  meta: m => m,
  nom: t => t,
  corto: t => ({"Santiago del Estero": "Sgo. del Estero", "Tierra del Fuego": "T. del Fuego", "Buenos Aires": "Bs. As."})[t] || t,
  // el nombre de un indicador al costado de la matriz y de la regresión, cortado a n letras (en inglés, con un nombre corto para los que cortados quedan iguales)
  rotulo: (id, t, n) => t.slice(0, n),
  region: r => r,
  pMenor: "menor a 0,001",
  sinCero: t => t.replace("-0,0", "0,0"),
  sinSeries: "No se pudieron cargar los datos de cada año.",
  serieDesde: a => ` (serie desde ${a})`,
  sugerencia: (a, b) => `${a} ${yE(b.toLowerCase())}`,
  volverASumar: n => `Volver a sumar ${n}`,
  fueraDe: ns => `Fuera del cálculo: ${lista(ns)}.`,
  ultimo: "Último dato",
  pausar: "Pausar",
  reproducir: "Reproducir",
  evolucion: a => `Ver la evolución desde ${a}`,
  hastaCuatro: "Con 24 casos se pueden sumar hasta cuatro variables explicativas.",
  dispersion: (x, y) => `Diagrama de dispersión de ${x} ${yE(y)} por provincia`,
  eje: m => `${m.nombre}: ${m.unidad}`,
  punto: (n, x, vx, y, vy, fuera) => `${n}. ${x}: ${vx}. ${y}: ${vy}. ${fuera ? "Fuera del cálculo: al elegirla, vuelve a sumarse" : "Al elegirla, sale del cálculo"}`,
  recta: arriba => `${arriba ? "Por encima" : "Por debajo"} de la recta`,
  tamano: "Tamaño: población",
  pocas: "Hacen falta al menos cinco jurisdicciones con dato para calcular la relación.",
  cifras: ["Jurisdicciones", "r de Pearson", "R²", "ρ de Spearman", "Valor p"],
  logaritmo: (x, y) => `Calculado sobre el logaritmo de ${x && y ? "ambos ejes" : x ? "el eje horizontal" : "el eje vertical"}`,
  // la lectura: la relación entre los dos indicadores, si puede deberse al azar, si unos pocos casos pesan mucho y si los períodos son distintos
  relacion: (n, r, rTx, nula, x, y) => `Con ${n} jurisdicciones, la relación es ${fuerza(r)} y ` + (nula ? "no muestra una tendencia clara"
    : `${r > 0 ? "positiva" : "negativa"}: las jurisdicciones con valores más altos en «${x}» tienden a tener valores ${r > 0 ? "más altos" : "más bajos"} en «${y}»`) + ` (r = ${rTx}). `,
  azar: (claro, pTx) => claro ? `Es poco probable que una relación así aparezca solo por azar (valor p ${pTx}). `
    : `Con tan pocos casos, una relación de este tamaño puede aparecer por azar (valor p ${pTx}), así que no alcanza para afirmar que existe. `,
  rangos: rhoTx => `La correlación por rangos de Spearman es ${rhoTx}: la diferencia sugiere que unos pocos casos extremos o una forma no lineal pesan en el resultado. `,
  mueve: (n, r2, r2Tx, cambia) => `${n} es la jurisdicción que más mueve la recta: sin ella, r sería ${r2Tx}${cambia ? ` y la relación pasaría a ser ${fuerza(r2)}` : ""}. `,
  periodos: (x, y) => `Los datos no son del mismo período: ${x.nombre} es de ${x.periodo} ${yE(y.nombre)}, de ${y.periodo}. `,
  delAnio: a => ` El gráfico muestra el año ${a}: los valores son de ese año y pueden diferir del último dato, que en algunos indicadores es un promedio de varios años.`,
  masArriba: "Más arriba de lo que marca la recta",
  masAbajo: "Más abajo de lo que marca la recta",
  jurisdiccion: "Jurisdicción",
  regionCol: "Región",
  fueraCelda: " (fuera del cálculo)",
  sinDato: "s/d",
  fuentes: (x, y) => [x, y].map(m => `${m.nombre}: ${m.unidad}, ${m.periodo}. Fuente: ${m.fuente}.`).join(" "),
  matriz: "Matriz de correlaciones entre los indicadores provinciales. Usá las flechas para pasar de una celda a otra y Enter para ver la dispersión de ese par",
  celda: (a, b, rTx) => `${a} ${yE(b)}: r ${rTx}`,
  celdaTip: (a, b, rTx, n, pTx) => `<b>${a}</b> ${yE(`<b>${b}</b>`)}<br>r = ${rTx}, ${n} jurisdicciones<br>valor p ${pTx}<br>Tocá para ver la dispersión`,
  matrizNota: (n, sig, total, porAzar) => `Cada celda es la correlación de Pearson entre dos indicadores en las ${n} jurisdicciones incluidas. Va de −1, en rojo (cuando uno sube, el otro baja), a 1, en azul (cuando suben juntos). ` +
    `En negrita, los pares con valor p menor a 0,05: son ${sig} de ${total}. Con tantos pares, unos ${porAzar} pueden dar significativos solo por azar: conviene mirar cada uno en la dispersión antes de sacar conclusiones. Tocá una celda para ver su dispersión.`,
  elegiUna: "Elegí al menos una variable explicativa.",
  sinModelo: "No se puede estimar el modelo con estas variables: hay muy pocos casos o dos variables miden casi lo mismo.",
  multiCols: ["Variable", "Coeficiente estandarizado", "Intervalo del 95%", "Valor p", "VIF"],
  intervalo: (lo, hi) => `${lo} a ${hi}`,
  modelo: (n, k, r2, y, r2a, pTx) => `Con ${n} jurisdicciones, ${k === 1 ? "el modelo con la variable elegida reproduce" : `el modelo con las ${k} variables elegidas reproduce`} el ${r2}% de las diferencias entre provincias en «${y}» (R² ajustado ${r2a}, valor p del modelo ${pTx}). `,
  // sig: [nombre, si es positiva] de cada variable que se distingue del azar. k: cuántas hay en el modelo
  claras: (sig, k) => sig.length ? `${k > 1 ? "Si las demás variables quedan fijas, l" : "L"}${sig.length > 1 ? "as relaciones con" : "a relación con"} ${lista(sig.map(([n, pos]) => `«${n}» (${pos ? "positiva" : "negativa"})`))} ${sig.length > 1 ? "siguen siendo claras: es poco probable que se deban" : k > 1 ? "sigue siendo clara: es poco probable que se deba" : "es clara: es poco probable que se deba"} al azar. `
    : `${k > 1 ? "Una vez que se tienen en cuenta las demás, ninguna variable muestra por sí sola" : "La variable elegida no muestra"} una relación que se pueda distinguir del azar. `,
  vif: "Algunas variables explicativas se superponen mucho entre sí (VIF mayor a 5): sus coeficientes por separado no son confiables. ",
  muchas: "Con tan pocos casos, más de tres variables explicativas vuelven inestable la estimación. ",
});
const CX = (() => {
  const L = CRUCES_TX, IND = R.cruces.map(L.meta), META = Object.fromEntries(IND.map(m => [m.id, m]));
  const FILAS = T.cruces_provincias.map(f => ({...f, territorio: L.nom(f.territorio)}));
  const COLOR_REGION = {CABA: tono("#18212B"), Pampeana: tono("#2C74B5"), NOA: tono("#B27A00"), NEA: tono("#C8102E"), Cuyo: tono("#7A4FA0"), Patagonia: tono("#74ACDF", "junto")};
  const st = {x: "madres_adolescentes", y: "aprender_mat", fuera: new Set(), tam: false, logx: false, logy: false,
              my: "mortalidad_infantil", mx: ["madres_adolescentes", "empleo_privado"]};
  // estado compartible en el enlace: ?cx=...&cy=...&cf=02,94
  const q = new URLSearchParams(location.search);
  if (META[q.get("cx")]) st.x = q.get("cx");
  if (META[q.get("cy")]) st.y = q.get("cy");
  (q.get("cf") || "").split(",").filter(c => FILAS.some(f => f.codigo_indec === c)).forEach(c => st.fuera.add(c));
  const guardar = () => {
    const u = new URL(location.href);
    u.searchParams.set("cx", st.x); u.searchParams.set("cy", st.y);
    if (st.fuera.size) u.searchParams.set("cf", [...st.fuera].join(",")); else u.searchParams.delete("cf");
    history.replaceState(history.state, "", u);
  };

  /* ---- estadística ---- */
  const media = a => a.reduce((s, v) => s + v, 0) / a.length;
  function pearson(x, y) {
    const mx = media(x), my = media(y); let sxy = 0, sxx = 0, syy = 0;
    for (let i = 0; i < x.length; i++) { const a = x[i] - mx, b = y[i] - my; sxy += a * b; sxx += a * a; syy += b * b; }
    return sxy / Math.sqrt(sxx * syy);
  }
  function rangos(a) {
    const idx = a.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]), r = new Array(a.length);
    for (let i = 0; i < idx.length;) {
      let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++;
      for (let k = i; k <= j; k++) r[idx[k][1]] = (i + j) / 2 + 1;
      i = j + 1;
    }
    return r;
  }
  const spearman = (x, y) => pearson(rangos(x), rangos(y));
  // función beta incompleta regularizada (Numerical Recipes), para los valores p de t y F
  function lgamma(z) {
    const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, .1208650973866179e-2, -.5395239384953e-5];
    let x = z, y = z, t = x + 5.5; t -= (x + .5) * Math.log(t); let s = 1.000000000190015;
    for (const k of c) s += k / ++y;
    return -t + Math.log(2.5066282746310005 * s / x);
  }
  function betacf(a, b, x) {
    let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap;
    if (Math.abs(d) < 1e-30) d = 1e-30; d = 1 / d; let h = d;
    for (let m = 1; m <= 200; m++) {
      const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d;
      const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-12) break;
    }
    return h;
  }
  function ibeta(x, a, b) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
  }
  const pT = (t, df) => ibeta(df / (df + t * t), df / 2, .5);            // p a dos colas
  const pF = (f, d1, d2) => ibeta(d2 / (d2 + d1 * f), d2 / 2, d1 / 2);
  function tCrit(df) { let lo = 0, hi = 50; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; pT(m, df) > .05 ? lo = m : hi = m; } return (lo + hi) / 2; }
  function simple(x, y) {
    const n = x.length, mx = media(x), my = media(y); let sxx = 0, sxy = 0, syy = 0;
    for (let i = 0; i < n; i++) { sxx += (x[i] - mx) ** 2; sxy += (x[i] - mx) * (y[i] - my); syy += (y[i] - my) ** 2; }
    const b = sxy / sxx, a = my - b * mx, res = y.map((v, i) => v - (a + b * x[i]));
    const sse = res.reduce((s, e) => s + e * e, 0), s2 = sse / (n - 2), se = Math.sqrt(s2 / sxx), t = b / se;
    const h = x.map(v => 1 / n + (v - mx) ** 2 / sxx), cook = res.map((e, i) => e * e / (2 * s2) * h[i] / (1 - h[i]) ** 2);
    return {n, a, b, r: sxy / Math.sqrt(sxx * syy), r2: 1 - sse / syy, p: pT(t, n - 2), s2, sxx, mx, res, cook, tc: tCrit(n - 2)};
  }
  function invertir(M) {
    const n = M.length, A = M.map((f, i) => [...f, ...f.map((_, j) => +(i === j))]);
    for (let c = 0; c < n; c++) {
      let piv = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
      if (Math.abs(A[piv][c]) < 1e-12) return null;
      [A[c], A[piv]] = [A[piv], A[c]];
      const d = A[c][c]; for (let j = 0; j < 2 * n; j++) A[c][j] /= d;
      for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c]; for (let j = 0; j < 2 * n; j++) A[r][j] -= f * A[c][j]; }
    }
    return A.map(f => f.slice(n));
  }
  // Regresión múltiple con variables estandarizadas: los coeficientes se comparan entre sí
  function multiple(y, xs) {
    const n = y.length, k = xs.length, z = a => { const m = media(a), s = Math.sqrt(a.reduce((t, v) => t + (v - m) ** 2, 0) / (n - 1)); return a.map(v => (v - m) / s); };
    const zy = z(y), zx = xs.map(z), X = zy.map((_, i) => [1, ...zx.map(c => c[i])]);
    const XtX = X[0].map((_, a) => X[0].map((_, b) => X.reduce((s, f) => s + f[a] * f[b], 0)));
    const inv = invertir(XtX); if (!inv) return null;
    const Xty = X[0].map((_, a) => X.reduce((s, f, i) => s + f[a] * zy[i], 0));
    const beta = inv.map(f => f.reduce((s, v, j) => s + v * Xty[j], 0));
    const sse = zy.reduce((s, v, i) => s + (v - X[i].reduce((t, x, j) => t + x * beta[j], 0)) ** 2, 0), sst = zy.reduce((s, v) => s + v * v, 0);
    const df = n - k - 1, s2 = sse / df, r2 = 1 - sse / sst, tc = tCrit(df);
    const Rxx = zx.map(a => zx.map(b => a.reduce((s, v, i) => s + v * b[i], 0) / (n - 1))), Rinv = invertir(Rxx);
    const coef = beta.slice(1).map((b, j) => { const se = Math.sqrt(s2 * inv[j + 1][j + 1]); return {b, se, p: pT(b / se, df), lo: b - tc * se, hi: b + tc * se, vif: Rinv ? Rinv[j][j] : null}; });
    const F = (r2 / k) / ((1 - r2) / df);
    return {n, k, df, r2, r2a: 1 - (1 - r2) * (n - 1) / df, coef, pF: pF(F, k, df)};
  }

  /* ---- utilidades ---- */
  const fm = id => loc.format(`,.${META[id].dec}f`);
  const fr = v => loc.format(",.2f")(v);
  const fp = p => p < .001 ? L.pMenor : loc.format(",.3f")(p);
  // Evolución en el tiempo: las series por año se bajan aparte, solo cuando alguien las pide
  const SR = R.cruces_series || {};
  let SER = null, cargando = null, reloj = null;
  st.anio = null;
  const conSerie = () => SR[st.x] && SR[st.y] && Math.max(SR[st.x][0], SR[st.y][0]) < Math.min(SR[st.x][1], SR[st.y][1]);
  const anios = () => d3.range(Math.max(SR[st.x][0], SR[st.y][0]), Math.min(SR[st.x][1], SR[st.y][1]) + 1);
  const cargar = () => cargando || (cargando = d3.csv(RAIZ + "datos/cruces_series.csv", d3.autoType).then(filas => {
    SER = {};
    filas.forEach(r => { const c = String(r.codigo_indec).padStart(2, "0"); ((SER[r.id] ||= {})[c] ||= {})[r.anio] = r.valor; });
  }, e => { cargando = null; avisar(L.sinSeries); throw e; }));
  const valor = (k, c, a) => SER?.[k]?.[c]?.[a] ?? null;
  const filas = () => st.anio == null || !SER || !conSerie() ? FILAS
    : FILAS.map(f => ({...f, [st.x]: valor(st.x, f.codigo_indec, st.anio), [st.y]: valor(st.y, f.codigo_indec, st.anio)}));
  const validos = (ids) => filas().filter(f => !st.fuera.has(f.codigo_indec) && ids.every(k => f[k] != null && isFinite(f[k])));
  const logOk = id => FILAS.every(f => f[id] == null || f[id] > 0);
  const tx = (id, log) => log ? v => Math.log10(v) : v => v;

  /* ---- controles ---- */
  if (!document.getElementById("f-cruces")) return {pearson, spearman, simple};
  const selX = document.getElementById("cx-x"), selY = document.getElementById("cx-y"), selMY = document.getElementById("cm-y");
  const temas = [...new Set(IND.map(m => m.tema))];
  const opciones = temas.map(t => `<optgroup label="${t}">` + IND.filter(m => m.tema === t)
    .map(m => `<option value="${m.id}">${m.nombre}${R.cruces_series?.[m.id] ? L.serieDesde(R.cruces_series[m.id][0]) : ""}</option>`).join("") + `</optgroup>`).join("");
  [selX, selY, selMY].forEach(s => s.innerHTML = opciones);
  const listaMX = document.getElementById("cm-x");
  listaMX.innerHTML = IND.map(m => `<label><input type="checkbox" value="${m.id}"> ${m.nombre}</label>`).join("");
  const SUG = [["empleo_privado", "homicidios"], ["madres_adolescentes", "aprender_mat"], ["madres_adolescentes", "mortalidad_infantil"], ["empleo_privado", "autos"],
               ["densidad", "robos"], ["protegida", "turistas_eti"], ["escolarizacion", "aprender_len"]]
    .filter(([a, b]) => META[a] && META[b]);
  document.getElementById("cx-sug").innerHTML = SUG.map(([a, b], i) =>
    `<button type="button" class="enlace cx-chip" data-i="${i}">${L.sugerencia(META[a].nombre, META[b].nombre)}</button>`).join("");

  const sincronizar = () => {
    selX.value = st.x; selY.value = st.y; selMY.value = st.my;
    ["logx", "logy"].forEach(k => {
      const id = k === "logx" ? st.x : st.y, cb = document.getElementById(`cx-${k}`);
      cb.disabled = !logOk(id); if (cb.disabled) st[k] = false; cb.checked = st[k];
    });
    document.getElementById("cx-tam").checked = st.tam;
    document.getElementById("cx-caba").setAttribute("aria-pressed", st.fuera.has("02"));
    // lo que quedó fuera del cálculo (etapa 16): cada jurisdicción con su cruz, y "Volver a sumar todas" solo si hay alguna afuera
    const fuera = FILAS.filter(f => st.fuera.has(f.codigo_indec)).sort((p, q) => p.territorio.localeCompare(q.territorio, "es"));
    document.getElementById("cx-fuera").hidden = !fuera.length;
    document.getElementById("cx-fuera-lista").innerHTML = fuera.map(f => `<li><span class="con-bandera">${bandera(f.codigo_indec)}<span>${f.territorio}</span></span>` +
      `<button type="button" class="dx-quitar" data-c="${f.codigo_indec}" aria-label="${L.volverASumar(f.territorio)}"><svg viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M3 3l6 6M9 3l-6 6"/></svg></button></li>`).join("");
    document.getElementById("cx-fuera-estado").textContent = fuera.length ? L.fueraDe(fuera.map(f => f.territorio)) : "";
    listaMX.querySelectorAll("input").forEach(i => { i.checked = st.mx.includes(i.value); i.disabled = i.value === st.my; });
  };
  const barraTiempo = () => {
    const caja = document.getElementById("cx-tiempo"), ok = conSerie();
    caja.hidden = !ok; if (!ok) { parar(); st.anio = null; return; }
    const as = anios(), rango = document.getElementById("cx-anio");
    rango.min = as[0]; rango.max = as[as.length - 1];
    if (st.anio != null && (st.anio < as[0] || st.anio > as[as.length - 1])) st.anio = as[as.length - 1];
    rango.value = st.anio ?? as[as.length - 1];
    document.getElementById("cx-anio-v").textContent = st.anio ?? L.ultimo;
    document.getElementById("cx-ultimo").hidden = st.anio == null;
    document.getElementById("cx-play").textContent = reloj ? L.pausar : st.anio == null ? L.evolucion(as[0]) : L.reproducir;
  };
  const parar = () => { clearInterval(reloj); reloj = null; };
  const todo = (anim) => { sincronizar(); barraTiempo(); guardar(); DIB["cruces-disp"](anim); DIB["cruces-matriz"](false); DIB["cruces-multi"](false); };
  const irAnio = (a, anim) => { st.anio = a; barraTiempo(); DIB["cruces-disp"](anim); };
  document.getElementById("cx-anio").addEventListener("input", ev => { parar(); cargar().then(() => irAnio(+ev.target.value, false), () => {}); });
  document.getElementById("cx-ultimo").addEventListener("click", () => { parar(); irAnio(null, true); });
  document.getElementById("cx-play").addEventListener("click", () => {
    if (reloj) { parar(); barraTiempo(); return; }
    cargar().then(() => {
      const as = anios();
      if (st.anio == null || st.anio >= as[as.length - 1]) st.anio = as[0];
      irAnio(st.anio, true);
      reloj = setInterval(() => {
        if (st.anio >= as[as.length - 1]) { parar(); barraTiempo(); return; }
        irAnio(st.anio + 1, true);
      }, REDUCIR ? 1200 : 800);
      barraTiempo();
    }, () => {});
  });
  selX.addEventListener("change", () => { st.x = selX.value; todo(true); });
  selY.addEventListener("change", () => { st.y = selY.value; todo(true); });
  document.getElementById("cx-cambiar").addEventListener("click", () => { [st.x, st.y] = [st.y, st.x]; [st.logx, st.logy] = [st.logy, st.logx]; todo(true); });
  ["tam", "logx", "logy"].forEach(k => document.getElementById(`cx-${k}`).addEventListener("change", ev => { st[k] = ev.target.checked; todo(true); }));
  document.getElementById("cx-caba").addEventListener("click", () => { st.fuera.has("02") ? st.fuera.delete("02") : st.fuera.add("02"); todo(true); });
  // al volver a sumar todas, el botón desaparece: el foco pasa a "Sin CABA"
  document.getElementById("cx-reponer").addEventListener("click", () => { st.fuera.clear(); todo(true); document.getElementById("cx-caba").focus({preventScroll: true}); });
  // la cruz de cada jurisdicción la vuelve a sumar, y el foco pasa a la que quedó en su lugar (o a "Sin CABA" si no queda ninguna)
  document.getElementById("cx-fuera-lista").addEventListener("click", ev => {
    const bt = ev.target.closest(".dx-quitar"); if (!bt) return;
    const i = [...document.querySelectorAll("#cx-fuera-lista .dx-quitar")].indexOf(bt);
    st.fuera.delete(bt.dataset.c); todo(true);
    const quedan = [...document.querySelectorAll("#cx-fuera-lista .dx-quitar")];
    (quedan[Math.min(i, quedan.length - 1)] || document.getElementById("cx-caba")).focus({preventScroll: true});
  });
  document.getElementById("cx-sug").addEventListener("click", ev => {
    const b = ev.target.closest(".cx-chip"); if (!b) return;
    [st.x, st.y] = SUG[+b.dataset.i]; st.logx = false; st.logy = false; todo(true);
  });
  selMY.addEventListener("change", () => { st.my = selMY.value; st.mx = st.mx.filter(k => k !== st.my); todo(false); DIB["cruces-multi"](true); });
  listaMX.addEventListener("change", ev => {
    const v = ev.target.value;
    if (ev.target.checked) { if (st.mx.length >= 4) { ev.target.checked = false; document.getElementById("cm-aviso").textContent = L.hastaCuatro; return; } st.mx.push(v); }
    else st.mx = st.mx.filter(k => k !== v);
    document.getElementById("cm-aviso").textContent = "";
    DIB["cruces-multi"](true);
  });

  /* ---- dispersión ---- */
  let previo = {};
  function dispersion(anim) {
    const el = G("cruces-disp"); if (!el || !el.offsetParent) return;
    const enSerie = st.anio != null && SER && conSerie();
    const X = enSerie ? {...META[st.x], periodo: String(st.anio)} : META[st.x], Y = enSerie ? {...META[st.y], periodo: String(st.anio)} : META[st.y];
    const datos = validos([st.x, st.y]), todos = filas().filter(f => f[st.x] != null && f[st.y] != null);
    const todosAnios = k => enSerie ? Object.values(SER[k]).flatMap(o => Object.entries(o).filter(([a]) => +a >= anios()[0] && +a <= anios().at(-1)).map(([, v]) => v)) : todos.map(f => f[k]);
    const angosto = el.clientWidth < 560;
    const C = lienzo(el, angosto ? 400 : 500, {t: 34, r: angosto ? 14 : 24, b: 50, l: angosto ? 44 : 58});
    const {g, iw, ih, svg} = C;
    svg.attr("role", "group").attr("aria-label", L.dispersion(X.nombre, Y.nombre));
    const esc = (id, log, rango) => {
      const ext = d3.extent(todosAnios(id).filter(v => !log || v > 0));
      if (log) return d3.scaleLog().domain([ext[0] / 1.15, ext[1] * 1.15]).range(rango);
      const pad = (ext[1] - ext[0]) * .06 || 1;
      return d3.scaleLinear().domain([ext[0] - pad, ext[1] + pad]).nice().range(rango);
    };
    const x = esc(st.x, st.logx, [0, iw]), y = esc(st.y, st.logy, [ih, 0]);
    const fx = st.logx ? v => loc.format(",~r")(+v.toPrecision(2)) : v => loc.format(",")(v);
    const fy = st.logy ? v => loc.format(",~r")(+v.toPrecision(2)) : v => loc.format(",")(v);
    g.append("g").attr("class", "grilla").call(d3.axisLeft(y).ticks(5).tickSize(-iw).tickFormat("")).call(a => a.select(".domain").remove());
    g.append("g").attr("class", "grilla").attr("transform", `translate(0,${ih})`).call(d3.axisBottom(x).ticks(angosto ? 4 : 6).tickSize(-ih).tickFormat("")).call(a => a.select(".domain").remove());
    g.append("g").attr("class", "eje").call(d3.axisLeft(y).ticks(5, st.logy ? "~r" : undefined).tickFormat(fy).tickSize(0).tickPadding(8)).call(a => a.select(".domain").remove());
    g.append("g").attr("class", "eje").attr("transform", `translate(0,${ih})`).call(d3.axisBottom(x).ticks(angosto ? 4 : 6).tickFormat(fx).tickSize(0).tickPadding(8)).call(a => a.select(".domain").remove());
    const ajustar = (t, max) => { const n = t.node(); let txt = n.textContent; while (n.getComputedTextLength() > max && txt.length > 8) { txt = txt.slice(0, -2); n.textContent = txt.trimEnd() + "…"; } };
    ajustar(g.append("text").attr("class", "cx-eje-tit").attr("x", iw).attr("y", ih + 42).attr("text-anchor", "end").text(L.eje(X)), iw);
    ajustar(g.append("text").attr("class", "cx-eje-tit").attr("x", -(angosto ? 44 : 58) + 2).attr("y", -18).text(L.eje(Y)), iw + 40);
    // recta y franja de confianza del 95%, en la escala que se ve (logarítmica si está elegida)
    const tX = tx(st.x, st.logx), tY = tx(st.y, st.logy), inv = v => st.logy ? 10 ** v : v;
    let m = null;
    if (datos.length >= 5) {
      m = simple(datos.map(f => tX(f[st.x])), datos.map(f => tY(f[st.y])));
      const [x0, x1] = d3.extent(datos, f => tX(f[st.x])), pasos = d3.range(0, 41).map(i => x0 + (x1 - x0) * i / 40);
      const banda = pasos.map(v => { const yh = m.a + m.b * v, e = m.tc * Math.sqrt(m.s2 * (1 / m.n + (v - m.mx) ** 2 / m.sxx)); return {v, lo: inv(yh - e), hi: inv(yh + e), yh: inv(yh)}; });
      const px = v => x(st.logx ? 10 ** v : v), py = v => Math.max(-20, Math.min(ih + 20, y(v)));
      g.append("clipPath").attr("id", "cx-clip").append("rect").attr("width", iw).attr("height", ih);
      const capa = g.append("g").attr("clip-path", "url(#cx-clip)");
      const ar = capa.append("path").datum(banda).attr("fill", css("--celeste-suave")).attr("opacity", .8)
        .attr("d", d3.area().x(d => px(d.v)).y0(d => py(d.lo)).y1(d => py(d.hi)));
      const ln = capa.append("path").datum(banda).attr("fill", "none").attr("stroke", css("--azul")).attr("stroke-width", 2)
        .attr("d", d3.line().x(d => px(d.v)).y(d => py(d.yh)));
      if (anim && !REDUCIR) { aparecer(ar, 250); trazar(ln); }
    }
    // puntos
    const r = st.tam ? d3.scaleSqrt().domain([0, d3.max(FILAS, f => f.poblacion)]).range([3, angosto ? 22 : 30]) : () => angosto ? 5 : 6.5;
    const orden = [...todos].sort((a, b) => st.tam ? b.poblacion - a.poblacion : 0);
    const pts = g.append("g").attr("class", "cx-pts").selectAll("g").data(orden, d => d.codigo_indec).join("g").attr("class", "cx-punto")
      .attr("tabindex", 0).attr("role", "button")
      .attr("aria-label", d => L.punto(d.territorio, X.nombre, fm(st.x)(d[st.x]), Y.nombre, fm(st.y)(d[st.y]), st.fuera.has(d.codigo_indec)));
    const circ = pts.append("circle").attr("r", d => r(d.poblacion))
      .attr("fill", d => st.fuera.has(d.codigo_indec) ? "none" : COLOR_REGION[d.region])
      .attr("fill-opacity", st.tam ? .75 : .92)
      .attr("stroke", d => st.fuera.has(d.codigo_indec) ? css("--faint") : d.codigo_indec === prov ? css("--ink") : tono("#fff", "fondo"))
      .attr("stroke-width", d => d.codigo_indec === prov ? 2.6 : 1.4).attr("stroke-dasharray", d => st.fuera.has(d.codigo_indec) ? "2 2" : null);
    const pos = d => [x(d[st.x]), y(d[st.y])];
    pts.attr("transform", d => { const p = previo[d.codigo_indec] || pos(d); return `translate(${p[0]},${p[1]})`; });
    if (anim && !REDUCIR) {
      pts.transition().duration(Object.keys(previo).length ? 650 : 0).ease(EASE).attr("transform", d => `translate(${pos(d)})`);
      if (!Object.keys(previo).length) circ.attr("r", 0).transition().delay(escalon).duration(DUR_G).ease(EASE).attr("r", d => r(d.poblacion));
    } else pts.attr("transform", d => `translate(${pos(d)})`);
    previo = Object.fromEntries(todos.map(d => [d.codigo_indec, pos(d)]));
    // estela: el recorrido de la provincia elegida hasta el año que se muestra
    if (enSerie && NOMBRES[prov]) {
      const cam = anios().filter(a => a <= st.anio).map(a => [valor(st.x, prov, a), valor(st.y, prov, a)]).filter(([a, b]) => a != null && b != null && (!st.logx || a > 0) && (!st.logy || b > 0));
      g.insert("path", ".cx-pts").datum(cam).attr("fill", "none").attr("stroke", css("--ink")).attr("stroke-width", 1.4).attr("stroke-dasharray", "2 3").attr("opacity", .7)
        .attr("d", d3.line().x(d => x(d[0])).y(d => y(d[1])));
    }
    // etiquetas: primero la provincia elegida y las más alejadas de la recta; cada una prueba cuatro lugares
    // y se omite si pisa a otra o a un punto (se lee igual al pasar el cursor)
    const cajas = todos.map(d => { const [px, py] = pos(d), rr = r(d.poblacion); return [px - rr, py - rr, px + rr, py + rr]; });
    const pisa = (b, lista) => lista.some(c => b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1]);
    const peso = d => d.codigo_indec === prov ? 1e9 : m ? Math.abs(d[st.y] - (st.logy ? 10 ** (m.a + m.b * tX(d[st.x])) : m.a + m.b * tX(d[st.x]))) / (Math.abs(d[st.y]) + 1e-9) : 0;
    const puestas = [], et = [];
    [...todos].sort((a, b) => peso(b) - peso(a)).forEach(d => {
      const [px, py] = pos(d), rr = r(d.poblacion) + 3, txt = L.corto(d.territorio), w = txt.length * 6.1 + 2, h = 12;
      const lugares = [[px + rr, py + 4, "start"], [px - rr, py + 4, "end"], [px, py - rr - 3, "middle"], [px, py + rr + 11, "middle"]];
      for (const [lx, ly, an] of lugares) {
        const x0 = an === "start" ? lx : an === "end" ? lx - w : lx - w / 2, b = [x0, ly - h + 2, x0 + w, ly + 2];
        if (b[0] < 0 || b[2] > iw || b[1] < -30 || b[3] > ih) continue;
        const otras = cajas.filter((c, i) => todos[i] !== d);
        if (pisa(b, puestas) || pisa(b, otras)) continue;
        puestas.push(b); et.push({d, x: lx, y: ly, an}); return;
      }
    });
    const lab = g.append("g").selectAll("text").data(et).join("text").attr("class", l => "cx-lab" + (l.d.codigo_indec === prov ? " elegida" : "") + (st.fuera.has(l.d.codigo_indec) ? " fuera" : ""))
      .attr("x", l => l.x).attr("y", l => l.y).attr("text-anchor", l => l.an)
      .text(l => L.corto(l.d.territorio));
    if (anim && !REDUCIR) aparecer(lab, 500);
    // interacción
    const alternar = d => { st.fuera.has(d.codigo_indec) ? st.fuera.delete(d.codigo_indec) : st.fuera.add(d.codigo_indec); todo(true); };
    pts.on("click", (ev, d) => alternar(d))
      .on("keydown", (ev, d) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); alternar(d); } })
      .on("blur", ocultarTip)
      .on("pointerenter focus", (ev, d) => {
        const [px, py] = pos(d), i = datos.indexOf(d);
        const res = m && i >= 0 ? `<br>${L.recta(m.res[i] > 0)}` : "";
        mostrarTip(el, `<b>${d.territorio}</b><br>${X.nombre}: ${fm(st.x)(d[st.x])}<br>${Y.nombre}: ${fm(st.y)(d[st.y])}${res}`, px + (angosto ? 44 : 58), py + 34);
      }).on("pointerleave", ocultarSiMouse);
    // leyenda de regiones
    document.getElementById("cx-leyenda").innerHTML = Object.entries(COLOR_REGION).map(([k, c]) => `<span><i style="background:${c}"></i>${L.region(k)}</span>`).join("") +
      (st.tam ? `<span class="nota-tam">${L.tamano}</span>` : "");
    estadisticas(m, datos, X, Y);
  }

  function estadisticas(m, datos, X, Y) {
    const caja = document.getElementById("cx-stats"), lect = document.getElementById("cx-lectura"), resid = document.getElementById("cx-residuos");
    if (!m) { caja.innerHTML = ""; lect.textContent = L.pocas; resid.innerHTML = ""; return; }
    const xs = datos.map(f => tx(st.x, st.logx)(f[st.x])), ys = datos.map(f => tx(st.y, st.logy)(f[st.y]));
    const rho = spearman(xs, ys), log = st.logx || st.logy;
    caja.innerHTML = [m.n, fr(m.r), fr(m.r2), fr(rho), fp(m.p)].map((v, i) => [L.cifras[i], v])
      .map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join("") + (log ? `<div class="aclara">${L.logaritmo(st.logx, st.logy)}</div>` : "");
    let t = L.relacion(m.n, m.r, fr(m.r), fuerza(m.r) === "casi nula", X.nombre, Y.nombre) + L.azar(m.p < .05, fp(m.p));
    if (Math.abs(m.r - rho) > .2) t += L.rangos(fr(rho));
    const imax = m.cook.indexOf(Math.max(...m.cook));
    if (m.cook[imax] > 4 / m.n && m.n > 6) {
      const resto = datos.filter((_, i) => i !== imax), r2 = pearson(resto.map(f => tx(st.x, st.logx)(f[st.x])), resto.map(f => tx(st.y, st.logy)(f[st.y])));
      t += L.mueve(datos[imax].territorio, r2, fr(r2), fuerza(r2) !== fuerza(m.r));
    }
    if (X.periodo !== Y.periodo) t += L.periodos(X, Y);
    lect.textContent = t.trim();
    if (st.anio != null && SER && conSerie()) t += L.delAnio(st.anio);
    lect.textContent = t.trim();
    const conRes = datos.map((f, i) => ({f, e: m.res[i]})).sort((a, b) => b.e - a.e);
    const item = o => `<li><b>${o.f.territorio}</b> ${fm(st.y)(o.f[st.y])}</li>`;
    resid.innerHTML = `<div><h3>${L.masArriba}</h3><ol>${conRes.slice(0, 3).map(item).join("")}</ol></div>` +
      `<div><h3>${L.masAbajo}</h3><ol>${conRes.slice(-3).reverse().map(item).join("")}</ol></div>`;
    // tabla del par
    document.getElementById("cx-tabla").innerHTML = `<thead><tr><th>${L.jurisdiccion}</th><th>${L.regionCol}</th><th class="n">${X.nombre}</th><th class="n">${Y.nombre}</th></tr></thead><tbody>` +
      [...FILAS].sort((a, b) => a.territorio.localeCompare(b.territorio, "es")).map(f => `<tr${f.codigo_indec === prov ? ' class="elegida"' : ""}><td>${conBandera(f.codigo_indec, f.territorio + (st.fuera.has(f.codigo_indec) ? L.fueraCelda : ""))}</td><td>${L.region(f.region)}</td>` +
        `<td class="n">${f[st.x] == null ? L.sinDato : fm(st.x)(f[st.x])}</td><td class="n">${f[st.y] == null ? L.sinDato : fm(st.y)(f[st.y])}</td></tr>`).join("") + `</tbody>`;
    document.getElementById("cx-fuentes").textContent = L.fuentes(X, Y);
  }

  /* ---- matriz de correlaciones ---- */
  function matriz() {
    const el = G("cruces-matriz"); if (!el || !el.offsetParent) return;
    const ids = IND.map(m => m.id).filter(id => id !== "poblacion"), n = ids.length;
    const angosto = el.clientWidth < 620, izq = angosto ? 128 : 190, lado = Math.max(18, Math.min(36, (el.clientWidth - izq - 10) / n));
    el.innerHTML = "";
    const W = izq + lado * n + 10, H = lado * n + (angosto ? 120 : 170);
    // role group y no img: adentro hay celdas que se eligen
    const svg = d3.select(el).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("width", W).attr("role", "group")
      .attr("aria-label", L.matriz);
    const color = d3.scaleLinear().domain([-1, 0, 1]).range(["#C8102E", "#F4F1EA", "#2C74B5"].map(c => tono(c)));
    const celdas = [];
    ids.forEach((a, i) => ids.forEach((b, j) => {
      if (j >= i) return;
      const d = validos([a, b]); if (d.length < 8) return;
      const r = pearson(d.map(f => f[a]), d.map(f => f[b]));
      celdas.push({a, b, i, j, r, n: d.length, p: pT(r * Math.sqrt((d.length - 2) / (1 - r * r)), d.length - 2)});
    }));
    const g = svg.append("g").attr("transform", `translate(${izq},4)`);
    const cel = g.selectAll("g").data(celdas).join("g").attr("transform", d => `translate(${d.j * lado},${d.i * lado})`).attr("class", "cx-celda").attr("tabindex", (d, k) => k === 0 ? 0 : -1).attr("role", "button")
      .attr("aria-label", d => L.celda(META[d.a].nombre, META[d.b].nombre, fr(d.r)));
    cel.append("rect").attr("width", lado - 2).attr("height", lado - 2).attr("fill", d => color(d.r));
    if (lado >= 26) cel.append("text").attr("x", (lado - 2) / 2).attr("y", (lado - 2) / 2).attr("dy", ".35em").attr("text-anchor", "middle")
      .attr("class", d => "cx-r" + (d.p < .05 ? " sig" : "")).attr("fill", d => tintaSobre(color(d.r))).text(d => L.sinCero(loc.format(".1f")(d.r)));
    g.selectAll("text.fila").data(ids).join("text").attr("class", "etq-suave cx-mlab").attr("x", -8).attr("y", (d, i) => i * lado + lado / 2).attr("dy", ".35em").attr("text-anchor", "end")
      .text((d, i) => i === 0 ? "" : L.rotulo(d, META[d].nombre, angosto ? 18 : 30));
    // nombres de las columnas, debajo y en diagonal
    g.selectAll("text.col").data(ids.slice(0, -1)).join("text").attr("class", "etq-suave cx-mlab")
      .attr("transform", (d, j) => `translate(${j * lado + lado / 2},${n * lado + 4}) rotate(55)`).attr("dy", ".35em")
      .text(d => L.rotulo(d, META[d].nombre, angosto ? 16 : 26));
    const ir = d => { st.x = d.b; st.y = d.a; st.logx = st.logy = false; todo(false); document.getElementById("tab-cx-disp").click(); document.getElementById("f-cruces").scrollIntoView({behavior: REDUCIR ? "auto" : "smooth"}); };
    // con el teclado, la matriz es un solo lugar de Tab y las flechas van a la celda vecina (eran unas 1.500 paradas de Tab)
    const mover = (ev, d) => {
      const [di, dj] = {ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0]}[ev.key] || [];
      if (di == null) return;
      ev.preventDefault();
      for (let k = 1; k < n; k++) {
        const sig = celdas.findIndex(c => c.i === d.i + di * k && c.j === d.j + dj * k);
        if (sig < 0) continue;
        const nodos = cel.nodes(); nodos[celdas.indexOf(d)].setAttribute("tabindex", -1); nodos[sig].setAttribute("tabindex", 0); nodos[sig].focus();
        return;
      }
    };
    cel.on("click", (ev, d) => ir(d)).on("keydown", (ev, d) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); ir(d); } else mover(ev, d); })
      .on("blur", ocultarTip)
      .on("pointerenter focus", (ev, d) => mostrarTip(el, L.celdaTip(META[d.a].nombre, META[d.b].nombre, fr(d.r), d.n, fp(d.p)), izq + d.j * lado + lado / 2, d.i * lado))
      .on("pointerleave", ocultarSiMouse);
    const sig = celdas.filter(c => c.p < .05).length;
    document.getElementById("cm-matriz-nota").textContent = L.matrizNota(FILAS.length - st.fuera.size, n0(sig), n0(celdas.length), n0(Math.round(celdas.length * .05)));
  }

  /* ---- regresión múltiple ---- */
  function multi(anim) {
    const el = G("cruces-multi"); if (!el || !el.offsetParent) return;
    const Y = META[st.my], xs = st.mx.filter(k => k !== st.my), out = document.getElementById("cm-lectura"), tab = document.getElementById("cm-tabla");
    el.innerHTML = "";
    if (!xs.length) { out.textContent = L.elegiUna; tab.innerHTML = ""; return; }
    const d = validos([st.my, ...xs]);
    const res = d.length > xs.length + 3 ? multiple(d.map(f => f[st.my]), xs.map(k => d.map(f => f[k]))) : null;
    if (!res) { out.textContent = L.sinModelo; tab.innerHTML = ""; return; }
    const filas = xs.map((k, j) => ({k, ...res.coef[j]}));
    const angosto = el.clientWidth < 560;
    const C = lienzo(el, filas.length * 46 + 50, {t: 30, r: 20, b: 16, l: angosto ? 130 : 210});
    const {g, iw} = C, ext = Math.max(1, d3.max(filas, f => Math.max(Math.abs(f.lo), Math.abs(f.hi))));
    const x = d3.scaleLinear().domain([-ext, ext]).nice().range([0, iw]), yb = d3.scaleBand().domain(xs).range([0, filas.length * 46]).padding(.3);
    g.append("g").attr("class", "eje").call(d3.axisTop(x).ticks(5).tickFormat(v => loc.format(",")(v)).tickSize(0).tickPadding(8)).call(a => a.select(".domain").remove());
    g.append("line").attr("x1", x(0)).attr("x2", x(0)).attr("y1", 0).attr("y2", filas.length * 46).attr("stroke", css("--ink")).attr("stroke-dasharray", "3 3");
    const f = g.selectAll("g.f").data(filas).join("g").attr("transform", r => `translate(0,${yb(r.k) + yb.bandwidth() / 2})`);
    const tramo = f.append("line").attr("x1", r => x(r.lo)).attr("x2", r => x(r.hi)).attr("stroke", r => r.p < .05 ? css("--azul") : css("--faint")).attr("stroke-width", 3);
    const pto = f.append("circle").attr("cx", r => x(r.b)).attr("r", 6.5).attr("fill", r => r.p < .05 ? css("--azul") : tono("#fff", "fondo")).attr("stroke", r => r.p < .05 ? css("--azul") : css("--faint")).attr("stroke-width", 2);
    f.append("text").attr("x", -10).attr("dy", ".35em").attr("text-anchor", "end").attr("class", "etq").text(r => L.rotulo(r.k, META[r.k].nombre, angosto ? 20 : 34));
    if (anim && !REDUCIR) { tramo.attr("x1", x(0)).attr("x2", x(0)).transition().duration(DUR_G).ease(EASE).attr("x1", r => x(r.lo)).attr("x2", r => x(r.hi)); pto.attr("cx", x(0)).transition().duration(DUR_G).ease(EASE).attr("cx", r => x(r.b)); }
    tab.innerHTML = `<thead><tr>${L.multiCols.map((c, i) => `<th${i ? ' class="n"' : ""}>${c}</th>`).join("")}</tr></thead><tbody>` +
      filas.map(r => `<tr><td>${META[r.k].nombre}</td><td class="n">${fr(r.b)}</td><td class="n">${L.intervalo(fr(r.lo), fr(r.hi))}</td><td class="n">${fp(r.p)}</td><td class="n">${r.vif == null ? L.sinDato : loc.format(",.1f")(r.vif)}</td></tr>`).join("") + `</tbody>`;
    const sig = filas.filter(r => r.p < .05);
    let t = L.modelo(res.n, xs.length, loc.format(",.0f")(res.r2 * 100), Y.nombre, fr(res.r2a), fp(res.pF)) + L.claras(sig.map(r => [META[r.k].nombre, r.b > 0]), xs.length);
    if (filas.some(r => r.vif > 5)) t += L.vif;
    if (xs.length > 3) t += L.muchas;
    out.textContent = t.trim();
  }

  DIB["cruces-disp"] = dispersion; DIB["cruces-matriz"] = matriz; DIB["cruces-multi"] = multi;
  sincronizar();
  return {todo, pearson, spearman, simple};
})();

parte("departamentos");  // el mapa de los departamentos: scripts/partes/departamentos.js

parte("indice");  // Tu índice: scripts/partes/indice.js

document.querySelectorAll(".conmutador:not(.pestanas):not([data-propio])").forEach(conm => {
  const k = conm.dataset.g;
  conm.querySelectorAll("button").forEach((b, i) => b.addEventListener("click", () => {
    if (MED[k] === b.dataset.m) return;
    MED[k] = b.dataset.m;
    conm.style.setProperty("--i", i);
    conm.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
    cambiarVista(conm.dataset.dib || k);
  }));
});

/* Grillas parejas (22 de octubre de 2026, pedido del autor: "en las cards de herramientas queda una sola colgada en una segunda fila, lo
   que deberías hacer es que todas estén en una fila, ajustar el tamaño o que quede proporcional"). La cantidad de columnas la sigue poniendo
   datina.css según el ancho, pero las tarjetas se reparten en filas parejas, que llenan el ancho: con 5 tarjetas y 3 columnas van 3 arriba
   y 2 abajo, más anchas, con 4 y 3 columnas van 2 y 2, y con una sola fila las tarjetas ocupan todo el ancho. Se vuelve a repartir al
   cambiar el ancho o las tarjetas (el perfil provincial cambia con la provincia). En el celular, si la grilla pasa a desplazarse de
   costado, no se toca. Desde el 5 de noviembre de 2026 las tarjetas del perfil provincial no pasan por acá: el autor pidió "que las cards
   queden todas del mismo tamaño", y repartirlas daba tres anchos en una misma página. Ver .perfil-tarjetas en datina.css */
const EQUILIBRAR = ".programas-grid, .pie-mapa";
(() => {
  // visto: el ancho y la cantidad de tarjetas con que se repartió cada grilla, para no repetir el trabajo si no cambiaron
  const visto = new WeakMap(), vigiladas = new WeakSet(), medidas = new ResizeObserver(es => es.forEach(e => equilibrar(e.target)));
  function equilibrar(g) {
    const hs = [...g.children].filter(h => !h.hidden), clave = g.clientWidth + ":" + hs.length;
    if (visto.get(g) === clave) return;
    visto.set(g, clave);
    g.style.gridTemplateColumns = ""; hs.forEach(h => { h.style.gridColumn = ""; });
    const cs = getComputedStyle(g);
    if (!g.clientWidth || !cs.display.includes("grid") || cs.gridAutoFlow.includes("column")) return;
    // las columnas que pone datina.css en este ancho, y cuántas filas hacen falta con las tarjetas que hay
    const m = cs.gridTemplateColumns.split(" ").filter(Boolean).length, n = hs.length;
    if (m < 2 || n < 2) return;
    const filas = Math.ceil(n / m), base = Math.floor(n / filas), extra = n % filas;
    // las primeras `extra` filas llevan una tarjeta más: en una grilla de base × (base + 1) columnas, cada tarjeta ocupa las que le tocan
    const cols = extra ? base * (base + 1) : base;
    if (cols === m && !extra) return;
    g.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
    if (extra) hs.forEach((h, i) => { h.style.gridColumn = `span ${i < extra * (base + 1) ? base : base + 1}`; });
  }
  // de nuevo: también con el mismo ancho y la misma cantidad, porque las tarjetas pueden ser otras (sin su lugar en la grilla)
  const todas = (deNuevo = false) => document.querySelectorAll(EQUILIBRAR).forEach(g => {
    if (!vigiladas.has(g)) { vigiladas.add(g); medidas.observe(g); }
    if (deNuevo) visto.delete(g);
    equilibrar(g);
  });
  todas();
  // las grillas que arma el código después o a las que les cambian las tarjetas
  let pendiente = false;
  new MutationObserver(ms => {
    if (pendiente || !ms.some(m => m.target.closest?.(EQUILIBRAR) || [...m.addedNodes].some(n => n.matches?.(EQUILIBRAR) || n.querySelector?.(EQUILIBRAR)))) return;
    pendiente = true;
    requestAnimationFrame(() => { pendiente = false; todas(true); });
  }).observe(document.body, {childList: true, subtree: true});
})();

/* La marca del botón elegido (14 de octubre de 2026): supone que los botones miden todos lo mismo, pero en pantallas muy angostas una
   palabra larga ("Evolución", "Elecciones") no entra en su parte, la grilla agranda ese botón y achica los otros, y la marca quedaba
   corrida, tapando media etiqueta. Cuando los anchos no son iguales, la marca toma la posición y el ancho del botón elegido (clase
   "medido"). Se vuelve a medir al cambiar la elección o el tamaño. Con botones iguales no cambia nada */
(() => {
  const medir = c => {
    const bs = [...c.querySelectorAll(":scope > button")], b = bs.find(x => x.getAttribute("aria-pressed") === "true" || x.getAttribute("aria-selected") === "true");
    if (!b || !c.offsetWidth) return;
    const ws = bs.map(x => x.offsetWidth), distintos = Math.max(...ws) - Math.min(...ws) > 1;
    c.classList.toggle("medido", distintos);
    if (!distintos) return;
    // en medidas de la página, sin la escala de una animación que esté en curso
    const rc = c.getBoundingClientRect(), rb = b.getBoundingClientRect(), esc = rc.width / c.offsetWidth || 1;
    c.style.setProperty("--x", `${(rb.left - rc.left) / esc - c.clientLeft}px`);
    c.style.setProperty("--w", `${rb.width / esc}px`);
  };
  const ro = new ResizeObserver(es => es.forEach(e => medir(e.target)));
  const mo = new MutationObserver(ms => new Set(ms.map(m => m.target.closest(".conmutador"))).forEach(c => c && medir(c)));
  document.querySelectorAll(".conmutador").forEach(c => {
    ro.observe(c);
    mo.observe(c, {subtree: true, attributes: true, attributeFilter: ["aria-pressed", "aria-selected"]});
  });
})();

/* ---------- pestañas dentro de una tarjeta ----------
   También las de una ficha con vistas (fichas unidas, R7, 28 de octubre de 2026): cada pestaña es una de las fichas que se unieron, con sus
   controles y su gráfico, y lo que va fuera del panel (su texto, sus notas y su tabla para descargar) lleva data-panel y se muestra con ella */
document.querySelectorAll(".pestanas").forEach(tl => {
  const tabs = [...tl.querySelectorAll('[role="tab"]')], art = tl.closest("article.ficha");
  const mostrar = (t, foco) => {
    tabs.forEach((x, i) => {
      const on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute("aria-controls")).hidden = !on;
      if (on) tl.style.setProperty("--i", i);
    });
    if (art) {
      const id = t.getAttribute("aria-controls");
      art.querySelectorAll("[data-panel]").forEach(e => {
        e.hidden = e.dataset.panel !== id;
        const vm = e.nextElementSibling?.classList.contains("ver-mas") ? e.nextElementSibling : null;
        if (e.matches(".lead") && !e.hidden) revisarLargo(e); else if (vm) vm.hidden = true;
      });
      // la tabla abierta era la de la otra vista: se cierra
      art.querySelector(".tabla-datos")?.remove();
      const vt = art.querySelector(".ver-tabla");
      if (vt) { vt.setAttribute("aria-expanded", "false"); vt.querySelector(".lbl").textContent = tr("Ver tabla"); }
    }
    if (foco) t.focus();
    // los gráficos de una pestaña oculta no tienen ancho: se dibujan al mostrarse
    document.getElementById(t.getAttribute("aria-controls")).querySelectorAll(".grafico[data-g]").forEach(gr => DIB[gr.dataset.g] && DIB[gr.dataset.g](!REDUCIR));
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => mostrar(t));
    t.addEventListener("keydown", ev => {
      const d = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0;
      if (d) { ev.preventDefault(); mostrar(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
  // la dirección de una de las fichas que se unieron abre su pestaña
  tabs.forEach(t => { const v = document.getElementById(t.getAttribute("aria-controls"))?.dataset.vieja; if (v) ABRIR_VIEJA[v] = () => mostrar(t); });
});
// al llegar con la dirección vieja, después del resto del arranque (mostrar usa revisarLargo, que se define más abajo)
if (ABRIR_VIEJA[ANCLA_VIEJA]) queueMicrotask(ABRIR_VIEJA[ANCLA_VIEJA]);

/* ---------- listado de áreas protegidas nacionales ---------- */
function tablaAreas() {
  const t = document.getElementById("tabla-areas"); if (!t) return;
  // en inglés, la categoría y el lugar ("Neuquén y Río Negro", "Mar Argentino") con su inglés. El nombre de cada área queda como está
  const en = IDIOMA === "en", cat = s => en ? EN.val(s) : s, lugar = s => !en ? s : s === "Mar Argentino" ? EN.val(s) : EN.lista(s.split(" y ").map(EN.nom));
  t.innerHTML = `<thead><tr><th>${tr("Área")}</th><th>${tr("Categoría")}</th><th>${tr("Dónde")}</th><th class="n">${tr("Año")}</th><th class="n">${tr("Hectáreas")}</th></tr></thead><tbody>` +
    T.parques_nacionales_lista.map(d => `<tr${NOMBRES[prov] && d.lugar.includes(NOMBRES[prov]) ? ' class="elegida"' : ""}><td>${d.nombre}</td><td>${cat(d.caracter)}</td><td>${lugar(d.lugar)}</td>` +
      `<td class="n">${d.anio}</td><td class="n">${n0(d.hectareas)}</td></tr>`).join("") + `</tbody>`;
}

/* ---------- tarjetas: etiqueta, cifra clave y acciones ---------- */
const sg = v => (v > 0 ? "+" : "") + pct(v);
// Cifra destacada de cada ficha. La sección de salud mental no lleva cifra destacada, para no dramatizar.
// [cifra, texto completo, leyenda corta]. El texto completo va en "En cifras" y en el buscador, que se leen sin la descripción de la
// ficha. Dentro de la ficha va la leyenda corta, que dice solo lo que la descripción no dice (el alcance o la población de referencia):
// así la descripción, la cifra y el comienzo del texto no repiten la misma frase (pedido del autor, 10 de octubre de 2026)
// el saldo comercial de la cifra destacada: el de lo que va del año si ya hay meses del año siguiente al último completo, y la tasa del plazo fijo
const BZ_Y = SX.balanza.ytd_anio > SX.balanza.anio, BZ_S = BZ_Y ? SX.balanza.ytd_saldo : SX.balanza.saldo;
const BZ_P = BZ_Y ? `entre enero y ${MESES[SX.balanza.ytd_mes - 1]} de ${SX.balanza.ytd_anio}` : `en ${SX.balanza.anio}`;
const BCR_PF = SX.bcra.variables.find(v => v.id === 12) || SX.bcra.variables[0];
// la variable con la que abre la ficha del Banco Central (la primera, el dólar minorista): su cifra destacada (E11, 27 de octubre de 2026)
const BCR_INI = SX.bcra.variables[0];
const CLAVE = {
  "f-petroleo": [`${n0(PG.kbd)} mil`, `barriles de petróleo por día produjo el país en ${PG.mes}${PG.record ? ", el valor más alto de la serie" : ""}`,
    `barriles por día en ${PG.mes}${PG.record ? ", el valor más alto de la serie" : ""}`],
  "f-gas": [n1(PG.gas), `millones de metros cúbicos de gas natural por día se produjeron en ${PG.mes}`, `millones de m³ por día en ${PG.mes}`],
  "f-gas-hogares": [pct(VV.pct_gas_red), `de los hogares cocinaba con gas de red en el Censo 2022. El ${pct(VV.pct_garrafa)}, con gas en garrafa`, "de los hogares del país cocinaba con gas de red"],
  "f-hidro-provincias": [pct(PG.top_pct), `del petróleo del país salió de ${PG.top} entre ${PG.v_desde} y ${PG.v_hasta}`, `del petróleo del país salió de ${PG.top}`],
  "f-areas-hidro": [pct(PG.areas_top10_pet), `del petróleo del país salió de las diez áreas de concesión que más produjeron en ${PG.areas_anio}`],
  "f-pozos": [`${PG.veces} veces`, `más petróleo por día produjo un pozo de shale que uno convencional en ${PG.pozos_mes}`],
  "f-empresas-hidro": [pct(PG.emp_top_pct), `del petróleo del país lo produjo ${PG.emp_top} entre ${PG.v_desde} y ${PG.v_hasta}`, `del petróleo del país lo produjo ${PG.emp_top}`],
  "f-empleo-hidro": [n0(CN.pet_emp), `puestos asalariados registrados en la extracción de petróleo y gas en el ${CN.emp_trim}, en las provincias con dato`,
    "puestos asalariados registrados del sector privado, suma de las provincias con dato"],
  "f-regalias": [pct(PG.reg_top_pct), `de los ingresos totales de ${PG.reg_top} fueron regalías en ${PG.reg_anio}`, `de los ingresos totales de ${PG.reg_top}`],
  "f-reservas": [`${n1(PG.res_hor_pet)} años`, `de producción de petróleo alcanzan las reservas comprobadas, al ritmo de ${PG.res_anio}`,
    `de petróleo, al ritmo de producción de ${PG.res_anio}`],
  "f-balanza-energetica": [n0(PG.bal_saldo), `millones de dólares de saldo ${PG.bal_saldo >= 0 ? "positivo" : "negativo"} tuvo el comercio exterior de energía en ${PG.bal_anio}`,
    `millones de dólares de saldo ${PG.bal_saldo >= 0 ? "positivo" : "negativo"} en ${PG.bal_anio}`],
  // E11: las etapas del último año, como la vista inicial. Antes era la rama horizontal, que está en otra vista
  "f-fracturas": [n0(PG.fr_etapas), `etapas de fractura informaron las empresas en ${PG.fr_ult} en formaciones no convencionales, el ${pct(PG.fr_vm_pct)} en Vaca Muerta`],
  "f-productividad": [`${n0(PG.cos_kbbl_ult)} mil`, `barriles de petróleo sacó en su primer año un pozo de shale de Vaca Muerta que empezó en ${PG.cos_ult}, ${n1(PG.cos_veces)} veces uno de ${PG.cos_ini}`,
    `barriles en promedio por pozo que empezó en ${PG.cos_ult}, ${n1(PG.cos_veces)} veces uno de ${PG.cos_ini}`],
  "f-gas-consumo": [`${n0(e.gas_pais)} m³`, `de gas natural consumió en promedio un usuario residencial en ${e.gas_anio}, y ${n0(e.gas_top[0][1])} en ${e.gas_top[0][0]}`,
    `por usuario, promedio del país en ${e.gas_anio}`],
  "f-permisos": [`${n0(CN.per_m2 / 1000)} mil m²`, `autorizaron los permisos de edificación de ${CN.per_municipios} municipios en ${CN.per_mes}` +
    (CN.per_var != null ? `, ${pct(Math.abs(CN.per_var))} ${CN.per_var < 0 ? "menos" : "más"} que un año antes` : ""),
    `autorizados en ${CN.per_mes} en ${CN.per_municipios} municipios` + (CN.per_var != null ? `, ${pct(Math.abs(CN.per_var))} ${CN.per_var < 0 ? "menos" : "más"} que un año antes` : "")],
  "f-hipotecas": [`${n0(CN.hip_ult)} mil millones`, `de pesos en créditos hipotecarios UVA otorgaron los bancos en ${CN.hip_mes}`, `de pesos en ${CN.hip_mes}`],
  "f-obra-publica": [`${n0(CN.op_total)} mil millones`, `de pesos invirtió la Nación en obra pública en ${CN.op_ult}, contra ${n0(CN.op_max)} mil millones en ${CN.op_max_anio}, el máximo desde ${CN.op_desde}, todo en pesos de ${CN.op_ult}`],
  "f-electricidad-provincias": [`${n0(e.el_pais)} kWh`, `de electricidad por habitante consumieron los hogares del país en ${e.el_ult}`, `por habitante, promedio del país en ${e.el_ult}`],
  "f-salarios": [`${n0(SA.pais)} pesos`, `era el salario bruto promedio de los asalariados registrados del sector privado en ${SA.mes}`, "promedio bruto del país"],
  "f-salario-docente": [`${n0(DC.pais)} pesos`, `de salario bruto cobraba en promedio un maestro de grado con 10 años de antigüedad en ${DC.trim}`,
    "por mes, promedio del país"],
  "f-inversion-educativa": [`${n0(IE.pais)} pesos`, `invirtió el Estado por cada alumno de las escuelas estatales en ${IE.anio}`, "por alumno, promedio del país"],
  "f-delitos": [n0(SG.total_tasa), `delitos registrados cada 100.000 habitantes en ${SG.anio}`, `delitos cada 100.000 habitantes en ${SG.anio}`],
  "f-robos": [n0(SG.robos), `robos registrados cada 100.000 habitantes en ${SG.anio}`, `robos cada 100.000 habitantes en el país en ${SG.anio}`],
  "f-homicidios": [n1(SG.hom_tasa), `víctimas de homicidios dolosos cada 100.000 habitantes en ${SG.anio}`, `víctimas cada 100.000 habitantes en el país en ${SG.anio}`],
  "f-sin-condena": [pct(SG.sn_sin), `de las personas privadas de libertad en las cárceles del país no tenía condena al 31 de diciembre de ${SG.sn_anio}`,
    `sin condena en el país al 31 de diciembre de ${SG.sn_anio}`],
  "f-carceles": [n0(SG.sn_tasa), `personas privadas de libertad en cárceles cada 100.000 habitantes al 31 de diciembre de ${SG.sn_anio}`,
    `personas cada 100.000 habitantes en el país al 31 de diciembre de ${SG.sn_anio}`],
  "f-cuentas-nacion": [pct(Math.abs(GBN.primario)), `del PBI fue el ${sobra(GBN.primario)} primario del Sector Público Nacional en ${GBN.anio}, antes de pagar los intereses de la deuda`,
    `del PBI fue el ${sobra(GBN.primario)} primario en ${GBN.anio}, antes de pagar los intereses de la deuda`],
  // E11: la cifra de la vista inicial, por impuesto en los doce meses. Antes era la recaudación de un año en % del PBI, que está en la otra vista
  "f-recaudacion": [pct(GRT.iva), `de la recaudación de impuestos nacionales de los doce meses hasta ${GRT.doce_hasta} fue IVA`],
  "f-deuda": [pct(GBD.pct), `del PBI era la deuda bruta de la Administración Central al ${GBD.fecha}`, `del PBI al ${GBD.fecha}`],
  "f-empleo-publico": [n1(GBC.cada_1000), `cargos ocupados cada 1.000 habitantes tenían las administraciones provinciales en ${GBC.anio}`, "cargos cada 1.000 habitantes en todo el país"],
  "f-pobreza-aglomerados": [pct(PZA.reg_max[1]), `de las personas de los aglomerados urbanos ${delReg(PZA.reg_max[0])} estaba bajo la línea de pobreza ` +
    `en el ${PZA.semestre}, la región con más pobreza`, `de las personas de los aglomerados urbanos ${delReg(PZA.reg_max[0])}, la región con más pobreza, en el ${PZA.semestre}`],
  "f-empresas-tamano": [pct(EM.tam_micro), `de las empresas privadas de industria, comercio y servicios del país eran microempresas en ${EM.anio}`,
    `de las empresas de industria, comercio y servicios del país eran microempresas en ${EM.anio}`],
  "f-informalidad": [pct(INF.pais), `de los ocupados de los 31 aglomerados urbanos tenía un empleo informal, en promedio, en ${INF.trimestres}, según la EPH del INDEC`,
    `de los ocupados tenía un empleo informal, promedio de ${INF.trimestres}`],
  "f-empleo-composicion": [pct(R.empleo_composicion.p_pct_asalariados_registrados), `de los puestos de trabajo del país eran de asalariados registrados en el ${R.empleo_composicion.p_ult}, según el INDEC`,
    `de los puestos de trabajo eran de asalariados registrados en el ${R.empleo_composicion.p_ult}`],
  "f-desocupacion": [pct(DSO.pais), `de las personas que trabajaban o buscaban trabajo en los 31 aglomerados urbanos estaba desocupada, en promedio, en ${DSO.trimestres}`,
    `desocupación de los 31 aglomerados, promedio de ${DSO.trimestres}`],
  "f-coparticipacion": [`${n2(CPA.pais_hab / 1e6)} millones de pesos`, `por habitante recibieron las provincias y CABA en ${CPA.anio} por la coparticipación federal y otros ` +
    `impuestos nacionales que se reparten por ley` + (Object.keys(CPA.atrasadas).length ? `, sin contar ${lista(Object.keys(CPA.atrasadas))}` : ""),
    Object.keys(CPA.atrasadas).length ? "por habitante, promedio de las jurisdicciones con datos" : "por habitante, promedio del país"],
  "f-sociedades": [n1(SOC.pais), `sociedades comerciales cada 100.000 habitantes se constituyeron en el país en ${SOC.anio}`,
    `sociedades nuevas cada 100.000 habitantes, ${SOC.anio}`],
  "f-grandes-empresas": [n0(GEM.grupos[0][1]), `de las 24 jurisdicciones tienen un establecimiento donde produce ${GEM.grupos[0][0]}, el grupo que está en más de ellas en la lista que Datina revisó en ${GEM.revisado}`,
    `de las 24 jurisdicciones tienen un establecimiento donde produce ${GEM.grupos[0][0]}, ${GEM.revisado}`],
  "f-empresas-lideres": [n0(LID.autos.primeras[0][1]), `de las 24 jurisdicciones tienen a ${LID.autos.primeras[0][0]} como la marca con más autos nuevos inscriptos, ${LID.autos.desde} a ${LID.autos.hasta}`,
    `de las 24 jurisdicciones tienen a ${LID.autos.primeras[0][0]} como la marca con más autos nuevos, ${LID.autos.desde} a ${LID.autos.hasta}`],
  "f-escuelas-secundarias": [n1(ESS.pais), `escuelas secundarias cada 1.000 chicos de 12 a 17 años había en todo el país en ${ESS.fecha}`,
    `escuelas secundarias cada 1.000 chicos de 12 a 17 años, ${ESS.fecha}`],
  "f-escuelas-primarias": [n1(ESP.pais), `escuelas primarias cada 1.000 chicos de 5 a 14 años había en todo el país en ${ESP.fecha}`,
    `escuelas primarias cada 1.000 chicos de 5 a 14 años, ${ESP.fecha}`],
  "f-distancia-hospital": [n1(DHO.pais), `km o más en línea recta separan a la mitad de las escuelas rurales del país del hospital público con ` +
    `internación más cercano, en ${DHO.fecha}`, `km de la escuela rural mediana al hospital público más cercano, ${DHO.fecha}`],
  "f-hospitales": [n1(HSP.pais), `hospitales públicos con internación cada 100.000 habitantes había en todo el país en ${HSP.fecha}`,
    `hospitales públicos con internación cada 100.000 habitantes, ${HSP.fecha}`],
  "f-medicos": [n1(MDC.pais), `médicos activos cada 10.000 habitantes había en todo el país a fines de ${MDC.anio}`,
    `médicos activos cada 10.000 habitantes, ${MDC.anio}`],
  "f-cobertura-suelo": [pct(MBS.nat), `de la superficie del país tenía vegetación natural en ${MBS.fin}, según MapBiomas. En ${MBS.ini}, el ${pct(MBS.nat_ini)}`,
    `de la superficie con vegetación natural, ${MBS.fin}`],
  "f-tv-paga": [n1(TVP.pais), `accesos de TV por suscripción cada 100 hogares había en todo el país en el ${TVP.trim}`,
    `accesos de TV por suscripción cada 100 hogares, ${TVP.trim}`],
  "f-telefonia": [n1(TF.pais), `accesos de telefonía fija cada 100 hogares había en todo el país en el ${TF.trim}`,
    `accesos de telefonía fija cada 100 hogares, ${TF.trim}`],
  "f-abandono": [pct(ABN.pais), `de los alumnos de la secundaria de ${ABN.anio} no se volvió a matricular en ${ABN.sig}, en todo el país`,
    `abandono de la secundaria, de ${ABN.anio} a ${ABN.sig}`],
  "f-deuda-provincias": [pesosDeuda(DPR.pais_hab), `por habitante debían las provincias y CABA al ${DPR.fecha_txt}` +
    (DPR.faltan.length ? `, sin contar ${lista(DPR.faltan)}` : ""), DPR.faltan.length ? "de deuda por habitante, promedio de las jurisdicciones con datos" : "de deuda por habitante, promedio del país"],
  "f-impuestos-provinciales": [`${n0(GBP.pais)} pesos`, `por habitante recaudaron de impuestos propios las provincias y CABA en ${GBP.anio}` + (GBP.faltan.length ? `, sin contar ${lista(GBP.faltan)}` : ""), GBP.faltan.length ? "por habitante, promedio de las jurisdicciones con datos" : "por habitante, promedio del país"],
  "f-presion-tributaria": [pct(PRT.pais), `de su producto recaudaron de impuestos propios las provincias y CABA en ${PRT.anio}` + (PRT.faltan.length ? `, sin contar ${lista(PRT.faltan)}` : ""),
    PRT.faltan.length ? `de su producto en impuestos propios, sin contar ${lista(PRT.faltan)}` : "de su producto en impuestos propios"],
  "f-nacidos-otro-pais": [pct(MGC.pct), `de las personas que vivían en el país en 2022 había nacido en otro país, según el Censo`,
    "de la población del país, según el Censo"],
  "f-migracion-interna": [pct(MGC.otra_pct), `de las personas que vivían en el país en 2022 había nacido en otra provincia, según el Censo`,
    "de la población del país había nacido en otra provincia, según el Censo"],
  "f-migracion-historia": [pct(MGH.max_pct), `de la población había nacido en otro país en el censo de ${MGH.max_anio}, la parte más alta desde ${MGH.ini}`,
    `de la población en el censo de ${MGH.max_anio}, el valor más alto`],
  "f-radicaciones": [n0(MGD.total), `residencias otorgó la Dirección Nacional de Migraciones en ${MGD.anio}`, `residencias en ${MGD.anio}`],
  "f-argentinos-exterior": [n0(MGO.personas), `personas nacidas en la Argentina vivían en otro país a mediados de ${MGO.anio}, según las Naciones Unidas`,
    `personas a mediados de ${MGO.anio}, según las Naciones Unidas`],
  "f-inflacion": [pct(EIP.interanual), `subieron los precios al consumidor en los doce meses hasta ${EIP.mes}, según el INDEC`,
    `en el país, en los doce meses hasta ${EIP.mes}`],
  "f-mayoristas": [pct(EMY.ia_ipim), `subieron los precios mayoristas en los doce meses hasta ${EMY.mes}, según el INDEC`, `en los doce meses hasta ${EMY.mes}`],
  "f-inflacion-rubros": [pct(EIP.div_max[1]), `subieron los precios de ${inicialMin(EIP.div_max[0])} en los doce meses hasta ${EIP.mes}, el rubro que más aumentó`,
    `${inicialMin(EIP.div_max[0])}, el rubro que más subió`],
  "f-salario-minimo": [pct(ESM.pct), `de la canasta básica total de un hogar de cuatro integrantes del Gran Buenos Aires pagaba el salario mínimo en ${ESM.mes}`,
    `de la canasta básica total de un hogar de cuatro integrantes pagaba el salario mínimo en ${ESM.mes}`],
  "f-canastas": [`${n0(ECB.cbt_hogar)} pesos`, `por mes necesitaba en ${ECB.mes} un hogar de cuatro integrantes del Gran Buenos Aires para no quedar bajo la línea de pobreza`,
    `por mes, la canasta básica total de un hogar de cuatro integrantes del Gran Buenos Aires en ${ECB.mes}`],
  "f-industria": [pct(Math.abs(IND.ia)), `${IND.ia < 0 ? "cayó" : "creció"} la producción de la industria en ${IND.mes} frente a ${IND.mes_ant}, según el INDEC`,
    `${IND.ia < 0 ? "cayó" : "creció"} la producción industrial en ${IND.mes} frente a ${IND.mes_ant}`],
  "f-crianza": [`${n0(ECR6.tot)} pesos`, `por mes costaba en ${ECR.mes} criar a un chico de 6 a 12 años, según la canasta de crianza del INDEC`,
    `por mes, la canasta de crianza de un chico de 6 a 12 años en ${ECR.mes}`],
  "f-salario-real": [pct(Math.abs(ESR.real_priv)), `${ESR.real_priv < 0 ? "bajó" : "subió"} en los doce meses hasta ${ESR.mes} el salario registrado del sector privado, descontada la inflación`,
    `${ESR.real_priv < 0 ? "bajó" : "subió"} el salario privado registrado en los doce meses hasta ${ESR.mes}, descontada la inflación`],
  "f-emae": [pct(Math.abs(EMA.interanual)), `${EMA.interanual < 0 ? "cayó" : "creció"} la actividad económica en ${EMA.mes} frente a ${EMA.mes_ant}, según el INDEC`,
    `${EMA.interanual < 0 ? "cayó" : "creció"} en ${EMA.mes} frente a ${EMA.mes_ant}`],
  "f-refugio": [n0(MGR.solicitudes), `solicitudes de refugio se presentaron en la Argentina en ${MGR.anio}, según la CONARE`,
    `solicitudes en ${MGR.anio}, según la CONARE`],
  // E11 (27 de octubre de 2026): la cifra de la vista inicial, por provincia, que es la del país en los doce meses. Antes era la del último mes
  "f-supermercados": [pct(Math.abs(ESU.prov.pais)), `${ESU.prov.pais < 0 ? "cayeron" : "crecieron"} las ventas de los supermercados del país, descontada la ` +
    `inflación de cada región, en los doce meses hasta ${ESU.mes} frente a los doce anteriores`, `${ESU.prov.pais < 0 ? "cayeron" : "crecieron"} las ventas del país en los doce meses hasta ${ESU.mes}`],
  "f-electricidad-sectores": [pct(e.els_pct.ind), `de la electricidad del país la usaron las industrias y los grandes comercios en ${e.el_ult}`,
    "de la electricidad del país la usaron las industrias y los grandes comercios"],
  "f-combustibles": [`${n0(CB.nafta)} pesos`, `por litro fue el precio mediano de la nafta súper en el surtidor en ${CB.mes}`,
    `por litro de nafta súper, mediana del país en ${CB.mes}`],
  "f-subsidios": [pct2(e.sub_pbi), `del producto interno bruto fueron los subsidios económicos a la energía en ${e.sub_pbi_anio}, según la Secretaría de Hacienda`,
    `del producto interno bruto en ${e.sub_pbi_anio}`],
  "f-centrales": [pct(e.pot_pct_renov_ult), `de la potencia eléctrica instalada del país era eólica o solar en ${e.pot_anio}, contra ${pct(e.pot_pct_renov_ini)} en ${e.pot_ini}`],
  "f-mundo-petroleo": [`N.º ${PG.mundo.crudo_kbd.puesto}`, `entre los productores de petróleo del mundo fue la Argentina en ${PG.mundo.crudo_kbd.anio}, según la EIA`,
    "entre los productores de petróleo, según la EIA"],
  "f-isac": [pct(Math.abs(CN.isac_var)), `${CN.isac_var < 0 ? "cayó" : "creció"} la actividad de la construcción en ${CN.isac_mes} frente al mismo mes del año anterior`,
    `${CN.isac_var < 0 ? "cayó" : "creció"} en ${CN.isac_mes} frente al mismo mes del año anterior`],
  "f-insumos": [`${CN.ins_suben} de ${CN.ins_n}`, `insumos de la construcción tuvieron más consumo aparente en los doce meses hasta ${CN.ins_mes} que en los doce anteriores`,
    `insumos tuvieron más consumo en los doce meses hasta ${CN.ins_mes} que en los doce anteriores`],
  "f-empleo-construccion": [n0(CN.emp_total), `puestos asalariados registrados en la construcción privada en el ${CN.emp_trim}`, "puestos asalariados registrados en todo el país"],
  "f-costo": [pct(Math.abs(CN.icc_real)), `${CN.icc_real < 0 ? "menos" : "más"} cuesta construir en el Gran Buenos Aires que en ${CN.costo_desde}, descontada la inflación`,
    `${CN.icc_real < 0 ? "menos" : "más"} cuesta construir que en ${CN.costo_desde}, descontada la inflación`],
  "f-vivienda": [pct(VV.pct_alquila), `de los hogares alquilaba su vivienda en el Censo 2022`, "de los hogares del país alquilaba su vivienda"],
  "f-hogares": [sg(e.crec_total), `creció la demanda eléctrica total entre ${e.anio_ini} y ${e.anio_ult}. La actividad económica creció ${pct(e.crec_emae)}`,
    `creció la demanda eléctrica total. La actividad económica creció ${pct(e.crec_emae)}`],
  "f-meses": [sg(e.dif_max_min), `más demanda eléctrica en ${e.mes_max} que en ${e.mes_min}, promedio de ${e.meses_desde} a ${e.meses_hasta}`, `más demanda en ${e.mes_max} que en ${e.mes_min}`],
  "f-adolescentes": [n1(nac.pct_ult), `de cada 100 nacimientos de ${nac.anio_ult} fueron de madres menores de 20 años. En ${nac.anio_ini} eran ${n1(nac.pct_ini)}`,
    `de cada 100 nacimientos del país en ${nac.anio_ult}`],
  // matrimonios y divorcios (23 de diciembre de 2026, docs/roadmap/DIVORCIOS.md): DVC.series[k] es [provincia, primer año, causas, último año, causas, año del máximo, máximo]
  "f-divorcios": [n0(DVC.caba.div), `divorcios se inscribieron en CABA en ${DVC.caba.anio}, y ${n0(DVC.caba.mat)} matrimonios`, `divorcios inscriptos en CABA en ${DVC.caba.anio}`],
  "f-divorcios-provincias": [n1(DVC.tasas.registro[0][2]), `divorcios cada 1.000 habitantes inscribió el Registro Civil de ${DVC.tasas.registro[0][0]} en ${DVC.tasas.registro[0][1]}`,
    `divorcios inscriptos cada 1.000 habitantes en ${DVC.tasas.registro[0][0]} en ${DVC.tasas.registro[0][1]}`],
  "f-divorcios-evolucion": (s => [n0(s[4]), `causas de divorcio entraron en la Justicia de ${s[0]} en ${s[3]}. En ${s[1]} habían sido ${n0(s[2])}`, `causas de divorcio en la Justicia de ${s[0]} en ${s[3]}`])(DVC.series[d3.minIndex(DVC.series, s => s[1])]),
  "f-divorcios-duracion": [pct(DVC.duracion.largos), `de los varones que se divorciaron en CABA en ${DVC.duracion.anio} llevaban 20 años o más de casados`, `de los varones que se divorciaron en CABA llevaban 20 años o más de casados`],
  "f-estado-conyugal": [pct(DVC.eph.todos.casados[1]), `de las personas de 14 años o más de los 31 aglomerados urbanos estaba casada en el ${DVC.eph.ult}. En el ${DVC.eph.base} era el ${pct(DVC.eph.todos.casados[0])}`,
    `de las personas de 14 años o más de los 31 aglomerados urbanos estaba casada en el ${DVC.eph.ult}`],
  "f-separados-aglomerados": [pct(DVC.aglomerados.pais), `de las personas de 14 años o más de los 31 aglomerados urbanos estaba separada o divorciada, en promedio, en ${DVC.aglomerados.trimestres}`,
    `de las personas de 14 años o más de los 31 aglomerados urbanos estaba separada o divorciada`],
  "f-hijos-separados": [pct(DVC.hijos.madre), `de los chicos de 0 a 17 años que viven con su madre o con su padre separado o divorciado viven con la madre, en promedio, en ${DVC.aglomerados.trimestres}`,
    `de los chicos que viven con su madre o su padre separado viven con la madre, en los 31 aglomerados urbanos`],
  "f-chicos-escuela": [conSigno(ESC.var_pct), `${ESC.var_pct < 0 ? "bajan" : "suben"} los chicos de 5 a 14 años del país entre ${ESC.anio} y ${ESC.anio_fin}, según las proyecciones del INDEC`,
    `en todo el país entre ${ESC.anio} y ${ESC.anio_fin}`],
  "f-poblacion-proy": [conSigno(PPY.var_pct), `va a crecer la población del país entre ${PPY.anio} y ${PPY.anio_fin}, de ${n1(PPY.hoy / 1e6)} a ${n1(PPY.fin / 1e6)} millones de personas, según las proyecciones del INDEC`,
    `en todo el país, de ${n1(PPY.hoy / 1e6)} a ${n1(PPY.fin / 1e6)} millones de personas`],
  "f-mortalidad": [n1(mo.tasa), `muertes de menores de un año por cada 1.000 nacidos vivos en ${mo.anio}. En ${mo.anio - 1}, ${n1(mo.tasa_prev)}`, `cada 1.000 nacidos vivos en todo el país en ${mo.anio}. En ${mo.anio - 1}, ${n1(mo.tasa_prev)}`],
  "f-pisa": [String(pz.mat), `puntos obtuvo la Argentina en matemática en PISA ${pz.anio}. El promedio de la OCDE fue ${pz.ocde_mat}`,
    `puntos en matemática en ${pz.anio}, contra ${pz.ocde_mat} del promedio de la OCDE`],
  "f-escolarizacion": [pct(es.pais_fin), `de los adolescentes en edad de cursar la secundaria estaba matriculado en ese nivel en ${es.fin}`,
    `de los adolescentes del país en edad de cursar la secundaria, en ${es.fin}`],
  "f-aprender": [pct(ap.mat), `de los estudiantes de 6° grado alcanzó un nivel satisfactorio o avanzado en matemática en Aprender ${ap.anio}`,
    "en matemática, en todo el país"],
  "f-empleo": [n1(em.cada_100_pais), `personas asalariadas registradas en el sector privado cada 100 habitantes en ${em.mes}`, "cada 100 habitantes en el país"],
  // cifras que faltaban (plan de mejora, D8, 28 de octubre de 2026): toda ficha lleva la suya, salvo las excepciones de la regla (SIN_CIFRA en
  // scripts/prueba_cifras.mjs y .claude/rules/visualizaciones.md)
  "f-nacimientos": [n0(nac.n_ult), `nacimientos se registraron en la Argentina en ${nac.anio_ult}`, `nacimientos en la Argentina en ${nac.anio_ult}`],
  "f-envejecimiento": [n1(EV.hoy), `personas de 65 años o más por cada 100 de 15 a 64 había en el país en ${EV.anio}`,
    `personas de 65 años o más por cada 100 de 15 a 64 en el país, ${EV.anio}`],
  // con las que pueden faltar si la fuente no llegó, como en sus textos
  ...(HB ? {"f-haberes": [pct(HB.pct_min_ad), `del salario promedio de los asalariados registrados equivalía el haber mínimo con los refuerzos en ${HB.anio}${HB.meses < 12 ? `, hasta ${MESES[HB.meses - 1]}` : ""}`,
    `del salario promedio registrado, el haber mínimo con refuerzos en ${HB.anio}${HB.meses < 12 ? `, hasta ${MESES[HB.meses - 1]}` : ""}`]} : {}),
  "f-ingresos-aglomerados": [`${n0(Math.round(IA.ipcf.pais / 1000) * 1000)} pesos`, `por mes por integrante del hogar era la mediana del ingreso en los 31 aglomerados ` +
    `urbanos en ${IA.trimestres}, en pesos del ${IA.trimestre}`, `por integrante por mes, mediana de los 31 aglomerados, en pesos del ${IA.trimestre}`],
  ...(PIN ? {"f-pensiones-invalidez": [n1(PIN.pais_cada_1000), `pensiones no contributivas por invalidez cada 1.000 habitantes había en el país en ${MESES[PIN.prov_mes - 1]} de ${PIN.prov_anio}`,
    `pensiones por invalidez cada 1.000 habitantes en el país`]} : {}),
  ...(AU ? {"f-auh": [n1(AU.pais_100), `hijos con AUH cada 100 menores de 18 años había en el país en ${MESES[AU.mes - 1]} de ${AU.anio}`, "cada 100 menores de 18 años en el país"]} : {}),
  ...(DS ? {"f-desempleo": [n1(DS.pais_1000), `personas cobraban el seguro de desempleo cada 1.000 habitantes en el país en ${MESES[DS.prov_mes - 1]} de ${DS.prov_anio}`,
    "cada 1.000 habitantes en el país"]} : {}),
  "f-protegida": [pct(nt.pct), `del territorio continental del país está dentro de áreas protegidas, ${nt.anio}`, "del territorio continental del país"],
  "f-parques": [n1(nt.pn_total_millones), `millones de hectáreas protegen las áreas nacionales, el ${pct(nt.pn_pct_mar)} en el mar`, "millones de hectáreas en áreas protegidas nacionales"],
  "f-cumbres": [n0(nt.cu_top_v), `metros sobre el nivel del mar: ${nt.cu_top}, en ${nt.cu_top_prov}, la cumbre más alta del país`, `metros: ${nt.cu_top}, la cumbre más alta del país`],
  "f-especies": [n0(nt.esp_top_v), `especies animales registradas en ${nt.esp_top}, el área nacional con más registros`, `especies animales registradas en ${nt.esp_top}, el área con más registros`],
  "f-visitas": [n1(nt.vis / 1e6), `millones de visitas a parques nacionales en ${nt.vis_anio}`, `millones de visitas en ${nt.vis_anio}`],
  "f-olimpicos-medallas": [n0(dpt.olim_medallas), `medallas ganó la Argentina en los Juegos Olímpicos de verano de ${dpt.olim_ini} a ${dpt.olim_ult}`,
    `medallas olímpicas de ${dpt.olim_ini} a ${dpt.olim_ult}`],
  "f-olimpicos-deportes": [n0(dpt.olim_dep_1_n), `medallas olímpicas ganó la Argentina en ${inicialMin(dpt.olim_dep_1)}, el deporte que más le dio, de ${dpt.olim_ini} a ${dpt.olim_ult}`,
    `medallas en ${inicialMin(dpt.olim_dep_1)} de ${dpt.olim_ini} a ${dpt.olim_ult}`],
  "f-olimpicos-atletas": [n0(dpt.olim_ult_atletas), `atletas compitieron por la Argentina en los Juegos Olímpicos de ${dpt.olim_ult_sede} ${dpt.olim_ult}`,
    `atletas en ${dpt.olim_ult_sede} ${dpt.olim_ult}`],
  "f-olimpicos-medallistas": [n0(dpt.olim_mt_max), `medallas olímpicas ganó${dpt.olim_mt_max_quienes.length > 1 ? "ron" : ""} ${lista(dpt.olim_mt_max_quienes)}` +
    `${dpt.olim_mt_max_quienes.length > 1 ? " cada uno" : ""}, la mayor cantidad entre los deportistas argentinos, de ${dpt.olim_ini} a ${dpt.olim_ult}`,
    `medallas${dpt.olim_mt_max_quienes.length > 1 ? " cada uno" : ""}: ${lista(dpt.olim_mt_max_quienes)}`],
  "f-deportistas-candidatas": [n0(dpt.dpc_fih_max), `veces fue elegida ${dpt.dpc_fih_quien} la mejor jugadora del mundo de la FIH, de ${dpt.dpc_fih_ini} a ${dpt.dpc_fih_fin}, más que cualquier otra persona en el hockey`,
    `veces la mejor del mundo: ${dpt.dpc_fih_quien}`],
  "f-mundiales-instancia": [n0(dpt.fut_titulos.length), `Copas del Mundo ganó la Argentina: ${lista(dpt.fut_titulos.map(String))}`,
    `Copas del Mundo: ${lista(dpt.fut_titulos.map(String))}`],
  "f-mundiales-partidos": [n0(dpt.fut_g), `partidos ganó la Argentina en los Mundiales, de los ${n0(dpt.fut_pj)} que jugó de ${dpt.fut_mund_ini} a ${dpt.fut_mund_ult}`,
    `ganados de ${n0(dpt.fut_pj)} jugados`],
  "f-mundiales-goleadores": [n0(dpt.fut_gol_1_n), `goles hizo ${dpt.fut_gol_1} en los Mundiales, más que cualquier otro argentino, de ${dpt.fut_mund_ini} a ${dpt.fut_mund_ult}`,
    `goles de ${dpt.fut_gol_1}, el que más hizo`],
  "f-seleccion-rivales": [n0(dpt.fut_sel_g), `partidos ganó la Selección mayor de los ${n0(dpt.fut_sel_pj)} que jugó de ${dpt.fut_sel_ini} a ${dpt.fut_sel_ult_anio}`,
    `ganados de ${n0(dpt.fut_sel_pj)} jugados`],
  "f-titulos-clubes": [n0(dpt.tit_1_n), `títulos de Primera División ganó ${dpt.tit_1}, más que cualquier otro club, de ${dpt.tit_ini} a ${dpt.tit_ult}`,
    `títulos de ${dpt.tit_1}, el que más ganó`],
  // un año: desde cuándo el que más títulos tiene está solo arriba (como "Desde ${...}" en el texto). Sin n0, que le pondría el punto de miles
  "f-titulos-historia": [String(dpt.tit_lider_desde), `es el año desde el que ${dpt.tit_lider} es el club con más títulos de Primera División, y en ` +
    `${dpt.tit_ult} suma ${n0(dpt.tit_1_n)}`, `desde entonces, ${dpt.tit_lider} es el club con más títulos`],
  "f-titulos-decadas": [pct(dpt.tit_cinco_pct), `de los ${n0(dpt.tit_total)} títulos de Primera División, de ${dpt.tit_ini} a ${dpt.tit_ult}, fueron ` +
    `de los cinco clubes con más títulos: ${lista(dpt.tit_cinco)}`, `de los títulos, de los cinco clubes que más ganaron`],
  // el último torneo por zona (14 de diciembre de 2026): los que más puntos sumaron en la fase regular, de cualquiera de las zonas. Con
  // más de tres, la cantidad
  "f-temporada-zonas": (() => {
    const P = dpt.lpf_ut_lideres_pts, m = Math.max(...dpt.lpf_ut_zonas.map(z => P[z]));
    const q = dpt.lpf_ut_zonas.flatMap(z => P[z] === m ? dpt.lpf_ut_lideres[z] : []), varios = q.length > 1, muchos = q.length > 3;
    const fin = dpt.lpf_ut_regular_jugados === dpt.lpf_ut_regular_total, pu = m === 1 ? "punto" : "puntos";
    const quienes = muchos ? `${n0(q.length)} equipos` : lista(q);
    return [n0(m), `${pu} ${varios ? "sumaron" : "sumó"} ${quienes}${varios ? ", cada uno," : ""} en la fase regular del Torneo ` +
      `${dpt.lpf_ut_torneo} ${dpt.lpf_anio} de la Liga Profesional${fin ? "" : `, hasta el ${dpt.lpf_hasta}`}, más que cualquier otro equipo`,
      muchos ? `${pu} de cada uno de los ${n0(q.length)} equipos que más sumaron`
        : `${pu} de ${varios ? "cada uno: " : ""}${quienes}, ${varios ? "los que más sumaron" : "el que más sumó"}`];
  })(),
  "f-temporada-tabla": (() => {
    // la temporada de la Liga Profesional: hasta qué día, mientras se juega (la fase regular para los puntos, la temporada para los goles),
    // y "los mismos que" cuando el primero lo es por el desempate. Con más de tres en un puesto, la cantidad y no los nombres
    const varios = dpt.lpf_lider.length > 1, muchos = dpt.lpf_lider.length > 3, solo = dpt.lpf_lider_pts > dpt.lpf_seg_pts,
      fin = dpt.lpf_regular_jugados === dpt.lpf_regular_total;
    const quienes = muchos ? `${n0(dpt.lpf_lider.length)} equipos` : lista(dpt.lpf_lider), pu = dpt.lpf_lider_pts === 1 ? "punto" : "puntos";
    const seg = dpt.lpf_seg.length > 3 ? `otros ${n0(dpt.lpf_seg.length)} equipos` : lista(dpt.lpf_seg);
    return [n0(dpt.lpf_lider_pts), `${pu} ${varios ? "sumaron" : "sumó"} ${quienes}${varios ? ", cada uno," : ""} en la fase regular ` +
      `de la temporada ${dpt.lpf_anio} de la Liga Profesional${fin ? "" : `, hasta el ${dpt.lpf_hasta}`}, ` +
      (solo ? "más que cualquier otro equipo" : `los mismos que ${seg}, que ${dpt.lpf_seg.length > 1 ? "quedan" : "queda"} abajo ` +
        `por diferencia de gol o por goles a favor`),
      muchos ? `${pu} de cada uno de los ${n0(dpt.lpf_lider.length)} equipos que comparten el primer puesto`
        : `${pu} de ${varios ? "cada uno: " : ""}${quienes}, ` +
          (solo ? (varios ? "los que más sumaron" : "el que más sumó") : (varios ? "primeros por el desempate" : "primero por el desempate"))];
  })(),
  "f-temporada-goleadores": (() => {
    const varios = dpt.lpf_goleador.length > 1, muchos = dpt.lpf_goleador.length > 3, fin = !!dpt.lpf_campeones.Clausura,
      go = dpt.lpf_goleador_n === 1 ? "gol" : "goles";
    const quienes = muchos ? `${n0(dpt.lpf_goleador.length)} jugadores`
      : lista(dpt.lpf_goleador.map((j, i) => `${j} (${lista(dpt.lpf_goleador_clubes[i])})`));
    return [n0(dpt.lpf_goleador_n), `${go} ${varios ? "hicieron" : "hizo"} ${quienes}${varios ? ", cada uno," : ""} en la temporada ` +
      `${dpt.lpf_anio} de la Liga Profesional${fin ? "" : `, hasta el ${dpt.lpf_hasta}`}, más que cualquier otro jugador`,
      muchos ? `${go} de cada uno de los ${n0(dpt.lpf_goleador.length)} goleadores`
        : `${go} de ${varios ? "cada uno: " : ""}${quienes}, ${varios ? "los goleadores" : "el goleador"}`];
  })(),
  "f-receptivo": [n1(tu.turistas / 1e6), `millones de turistas no residentes llegaron al país en ${tu.anio}`, `millones en ${tu.anio}, por todos los pasos de frontera`],
  "f-hoteles": [n1(tu.eoh_total), `millones de viajeros se hospedaron en hoteles y parahoteles en ${tu.eoh_anio}`, `millones en ${tu.eoh_anio}, en las localidades relevadas`],
  // E11: la cifra de la vista inicial, cada 1.000 habitantes. Antes era la cantidad de CABA, que está en la otra vista
  "f-eti": [n1(tu.eti_pc_top_v), `turistas del exterior cada 1.000 habitantes visitaron ${tu.eti_pc_top} en ${tu.eti_anio}, la jurisdicción con más en relación con su población, ` +
    `entre los que se fueron del país por Ezeiza o Aeroparque`, `cada 1.000 habitantes visitaron ${tu.eti_pc_top}, la jurisdicción con más en relación con su población`],
  "f-pobreza-ninez": [pct(PNZ.p0_17), `de las personas de 0 a 17 años de los 31 aglomerados urbanos vivía en hogares pobres en el ${PNZ.fin}`,
    `de los chicos, en hogares pobres en el ${PNZ.fin}`],
  "f-pobreza": [pct(R.pobreza.pob), `de las personas de los 31 aglomerados urbanos estaba bajo la línea de pobreza en el ${R.pobreza.sem}`,
    `de las personas, bajo la línea de pobreza en el ${R.pobreza.sem}`],
  // sin las motos de las jurisdicciones excluidas en distorsiones.json (E3, 26 de octubre de 2026): el total del país ya viene sin ellas
  // rutas y trenes (23 de diciembre de 2026, docs/roadmap/TRANSPORTE.md)
  "f-red-vial": [pct(VIAL.nacional.pct), `de la red vial nacional estaba pavimentado en ${VIAL.anio}. En las redes provinciales, el ${pct(VIAL.provincial.pct)}`, `de la red vial nacional estaba pavimentado en ${VIAL.anio}`],
  "f-red-vial-historia": (h => [pct(h[0][3]), `de la red vial nacional estaba pavimentado en ${h[0][0]}. En ${h.at(-1)[0]}, el ${pct(h.at(-1)[3])}`, `de la red vial nacional estaba pavimentado en ${h[0][0]}`])(VIAL.historia.filas),
  "f-rutas-nacionales": (r => [`${n0(r[1])} km`, `mide la ruta nacional ${r[0]}, la más larga del país, en el mapa de Vialidad Nacional de ${VIAL.rutas.anio_mapa}. Pasa por ${r[2].length} provincias`, `mide la ruta nacional ${r[0]}, la más larga del país`])(VIAL.rutas.top[0]),
  "f-red-vial-provincias": [`${n0(VIAL.prov.km[0][1])} km`, `de rutas nacionales y provinciales pavimentadas tenía ${VIAL.prov.km[0][0]} en ${VIAL.anio}, más que ninguna otra provincia`, `de rutas pavimentadas tenía ${VIAL.prov.km[0][0]} en ${VIAL.anio}`],
  "f-vias-historia": [`${n0(TREN.vias.max[1])} km`, `de vías de tren había en ${TREN.vias.max[0]}, el máximo de la serie. En ${TREN.vias.fin} eran ${n0(TREN.vias.km[TREN.vias.fin])}`, `de vías de tren había en ${TREN.vias.max[0]}, el máximo de la serie`],
  "f-vias-mapa": [`${n0(TREN.mapa.activas)} km`, `de vías de tren figuran activas en el mapa del Instituto Geográfico Nacional: el ${pct(TREN.mapa.pct_activas)} de las que registra`, `de vías de tren figuran activas en el mapa del IGN`],
  "f-trenes-pasajeros": [`${n1(TREN.amba.ult[1] / 1e6)} millones`, `de pasajeros pagaron boleto en los trenes del Área Metropolitana de Buenos Aires en ${TREN.amba.ult[0]}`, `de pasajeros en los trenes del Área Metropolitana en ${TREN.amba.ult[0]}`],
  "f-trenes-cargas": [`${n1(TREN.cargas.ult[1] / 1e6)} millones`, `de toneladas llevaron los trenes de carga en ${TREN.cargas.ult[0]}`, `de toneladas de carga en tren en ${TREN.cargas.ult[0]}`],
  "f-patentes": [n0(au.motos), `motos nuevas se inscribieron en ${au.anio}${au.moto_excluidos.length ? ` (sin contar las de ${lista(au.moto_excluidos)})` : ""}, ` +
    `${au.motos > au.autos ? "más" : "menos"} que autos (${n0(au.autos)})`,
    `motos en ${au.anio}${au.moto_excluidos.length ? ` sin ${lista(au.moto_excluidos)}` : ""}, ${au.motos > au.autos ? "más" : "menos"} que autos (${n0(au.autos)})`],
  "f-patentes-prov": [n1(au.pais_1000), `autos nuevos cada 1.000 habitantes en ${au.anio}`, "autos cada 1.000 habitantes en todo el país"],
  "f-pesca": [n0(pe.total), `toneladas de pescados y mariscos desembarcadas en ${pe.anio}`, `toneladas de todas las especies en ${pe.anio}, contra ${n0(pe.total_ini)} en ${pe.ini}`],
  "f-pesca-rio": [pct(pe.rio_top_pct), `de la pesca comercial en ríos de ${pe.rio_anio} fue ${pe.rio_top.toLowerCase()}`, `de las toneladas capturadas fue ${pe.rio_top.toLowerCase()}`],
  "f-soja": [n1(SJ.millones_ha), `millones de hectáreas se sembraron con soja en el país en la campaña ${SJ.campania}`, "millones de hectáreas sembradas en todo el país"],
  "f-nombres": [cu.nena, `${yE(cu.varon)} fueron los nombres más elegidos para los bebés en ${cu.nom_anio}`, `para las nenas ${yE(cu.varon)} para los varones, en todo el país`],
  "f-carne": [`${n1(cu.carne_v)} kg`, `de carne vacuna por habitante en ${cu.carne_anio}. En ${cu.carne_ini} eran ${n1(cu.carne_ini_v)} kg`,
    `de carne vacuna por habitante en ${cu.carne_anio}, contra ${n1(cu.carne_ini_v)} kg en ${cu.carne_ini}`],
  "f-vino": [`${n1(cu.vh)} litros`, `de vino por habitante se despacharon para la venta en el país en ${cu.vino_anio}. En ${cu.vh_max_anio}, el máximo de la serie, fueron ${n1(cu.vh_max)}`,
    `por habitante en ${cu.vino_anio}, contra ${n1(cu.vh_max)} en ${cu.vh_max_anio}, el máximo de la serie`],
  "f-yerba": [n1(CY.razon), `kilos de yerba mate se consumieron por cada kilo de café en ${CY.anio}`, `kilos de yerba por cada kilo de café, en ${CY.anio}`],
  "f-origen-cafe-yerba": [`${CY.misiones}%`, `de la hoja de yerba mate de ${CY.hoja_anio} se cosechó en Misiones`, `de la hoja de yerba de ${CY.hoja_anio} se cosechó en Misiones`],
  "f-yerba-exportacion": [n1(CY.exp), `millones de kilos de yerba mate se exportaron en ${CY.anio}`, `millones de kilos exportados en ${CY.anio}`],
  "f-yerba-paises": [`${n1(CY.uy_hab)} kg`, `de yerba mate por persona y por año se consumieron en Uruguay, promedio de ${CY.p1_ini} a ${CY.anio}. En la Argentina, ${n1(CY.ar_hab)} kg`,
    `por persona y por año en Uruguay, contra ${n1(CY.ar_hab)} kg en la Argentina`],
  // la Antártida (noviembre de 2026)
  "f-ant-mapa": [n0(ANT.n), `instalaciones de ${ANT.paises} países hay en la Antártida, según la lista de ${ANT.comnap_fecha}`, `instalaciones de ${ANT.paises} países`],
  "f-ant-bases": [n0(ANT.arg), `bases tiene la Argentina en la Antártida: ${ANT.arg_anual} funcionan todo el año y ${ANT.arg_verano}, solo en verano`, `bases argentinas: ${ANT.arg_anual} funcionan todo el año`],
  "f-ant-paises": [n0(ANT.top_v), `instalaciones tiene ${ANT.top}, el país con más. La Argentina tiene ${ANT.arg}`, `instalaciones tiene ${ANT.top}. La Argentina, ${ANT.arg}`],
  "f-ant-reclamos": [n0(ANT.reclaman), `países reclaman sectores de la Antártida. Los de la Argentina, Chile y el Reino Unido se superponen`, `países reclaman sectores de la Antártida`],
  "f-ant-tratado": [n0(ANT.partes), `países forman parte del Tratado Antártico. ${ANT.consultivas} deciden en sus reuniones`, `países forman parte del Tratado`],
  "f-ant-zonas": [n0(ANT.zaep), `zonas antárticas especialmente protegidas hay en ${ANT.ats_fecha}. La Argentina propuso ${ANT.arg_zaep}`, `zonas protegidas. La Argentina propuso ${ANT.arg_zaep}`],
  "f-ant-temperatura": [`${n1(ANT.temp.orcadas.dif)} °C`, `más de temperatura media tuvo Orcadas en sus últimos diez años con dato que en los primeros diez, desde ${ANT.temp.orcadas.ini}`, `más en Orcadas que en sus primeros diez años`],
  "f-ant-hielo": [`${n1(ANT.hielo_sep)} millones`, `de km² de hielo marino había en septiembre de ${ANT.hielo_fin}, ${n1(ANT.hielo_sep_base - ANT.hielo_sep)} menos que el promedio de 1981 a 2010`, `de km² de hielo marino en septiembre de ${ANT.hielo_fin}`],
  "f-ant-turismo": [n0(ANT.tu), `personas visitaron la Antártida con empresas de IAATO en la temporada ${ANT.tu_fin}`, `visitantes en la temporada ${ANT.tu_fin}`],
  "f-ant-presupuesto": [`${n1(ANT.gasto)} mil millones`, `de pesos gastó la Nación en programas antárticos en ${ANT.gasto_anio}, el ${ANT.gasto_pct.toLocaleString("es-AR")}% de todo su gasto`, `de pesos en programas antárticos en ${ANT.gasto_anio}`],
  "f-glaciares": [n0(cu.gl_total), `glaciares inventariados en ${cu.gl_n} provincias`, `inventariados en todo el país, en ${cu.gl_n} provincias`],
  "f-clima": [grados(cu.cl_max), `en ${cu.cl_max_anio} frente al promedio de 1991 a 2020, el año más cálido desde ${cu.cl_ini}`, `en ${cu.cl_max_anio}, el año más cálido de la serie`],
  "f-emisiones": [n1(GEI.pais_t_hab), `toneladas de CO₂ equivalente por habitante emitió el país en ${GEI.anio}: ${n1(GEI.pais_mt)} millones de toneladas en total`,
    `toneladas por habitante en el país, ${GEI.anio}`],
  "f-esperanza": [n1(nv.ev_pais), `años de esperanza de vida al nacer en el país en ${nv.ev_anio}`, "años en todo el país, mujeres y varones juntos"],
  "f-exporta-rubros": [`${n1(SX.rubros.total / 1000)} mil millones`, `de dólares en bienes exportó la Argentina en ${SX.rubros.anio}`, `de dólares en ${SX.rubros.anio}`],
  "f-complejos": [pct(SX.complejos.top[0].pct), `de lo exportado en el ${SX.complejos.periodo} salió del ${SX.complejos.top[0].n.toLowerCase()}, el primero`,
    `del ${SX.complejos.top[0].n.toLowerCase()}, el primero`],
  "f-destinos": [pct(SX.destinos.top[0].pct), `de las exportaciones del ${SX.destinos.periodo} fue a ${SX.destinos.top[0].n}, el primer país de destino`, `a ${SX.destinos.top[0].n}, el primer país de destino`],
  "f-exporta-provincias": [pct(SX.provincias.top3_pct), `de lo que exportó el país en ${SX.provincias.anio} salió de ${lista(SX.provincias.top3)}`,
    `de lo exportado por el país salió de ${lista(SX.provincias.top3)}`],
  "f-balanza": [`${n0(Math.abs(BZ_S))} millones`, `de dólares de ${BZ_S >= 0 ? "superávit" : "déficit"} comercial ${BZ_P}` +
    (SX.balanza.ytd_anio > SX.balanza.anio ? `, contra ${saldoTx(SX.balanza.ytd_saldo_ant)} en los mismos meses del año anterior` : ""), `de dólares de ${BZ_S >= 0 ? "superávit" : "déficit"} comercial ${BZ_P}`],
  "f-importaciones": [`${n1(SX.importaciones.total / 1000)} mil millones`, `de dólares en bienes importó la Argentina en ${SX.importaciones.anio}`, `de dólares en ${SX.importaciones.anio}`],
  "f-socios": [`${n0(Math.abs(SX.socios.def[1]))} millones`, `de dólares de saldo en contra con ${SX.socios.def[0]} entre ${SX.socios.desde} y ${SX.socios.hasta}, ` +
    `el mayor entre los ${SX.socios.n} países con más comercio`, `de saldo en contra con ${SX.socios.def[0]}, el mayor entre los principales socios`],
  "f-valor-kilo": [`${n2(VK.expo)} dólares`, `valió un kilo exportado en ${VK.anio}, según el INDEC`, `por kilo exportado en ${VK.anio}`],
  "f-socios-hist": (() => { const H = SX.socios_hist, s = H.importa.reduce((m, x) => x.p1 - x.p0 > m.p1 - m.p0 ? x : m);
    return [pct(s.p1), `de lo que importó la Argentina en ${H.anio} vino de ${s.lab}, frente al ${pct(s.p0)} en ${H.desde}`, `de lo importado vino de ${s.lab} en ${H.anio}`]; })(),
  "f-origen": [pct(SX.origen.top[0].pct), `de lo importado de ${SX.origen.periodo} vino de ${SX.origen.top[0].n}, el primer origen`, `desde ${SX.origen.top[0].n}, el primer origen`],
  "f-cuenta-corriente": [`${n0(Math.abs(SX.cuenta_corriente.total))} millones`, `de dólares de ${SX.cuenta_corriente.total < 0 ? "déficit" : "superávit"} en la cuenta corriente en ${SX.cuenta_corriente.anio}: ` +
    (SX.cuenta_corriente.total < 0 ? "por bienes, servicios, rentas y transferencias salieron más dólares de los que entraron" : "por bienes, servicios, rentas y transferencias entraron más dólares de los que salieron"), `de dólares de ${SX.cuenta_corriente.total < 0 ? "déficit" : "superávit"} en ${SX.cuenta_corriente.anio}`],
  "f-riesgo-pais": [`${n0(SX.riesgo_pais.mes_completo_valor)} puntos`, `básicos de riesgo país tuvo la Argentina en ${mesPer(SX.riesgo_pais.mes_completo)}, en promedio`, `puntos básicos en ${mesPer(SX.riesgo_pais.mes_completo)}`],
  "f-reservas-bcra": [`${n1(SX.reservas.valor / 1000)} mil millones`, `de dólares de reservas brutas tenía el Banco Central el ${fLarga(SX.reservas.fecha)}`, `de dólares el ${fLarga(SX.reservas.fecha)}`],
  // E11: la cifra de la variable con la que abre el gráfico. Antes era la tasa del plazo fijo, que está en otra opción del selector
  "f-bcra": BCR_INI.t === "dolar"
    ? [`${n0(BCR_INI.v)} pesos`, `costaba el ${BCR_INI.n.toLowerCase()}, el ${fLarga(BCR_INI.f)}, según el Banco Central`, `costaba el ${BCR_INI.n.toLowerCase()}, el ${fLarga(BCR_INI.f)}`]
    : [pct(BCR_PF.v), `nominal anual pagaban en promedio los plazos fijos a 30 días el ${fLarga(BCR_PF.f)}`, `nominal anual en plazos fijos a 30 días, el ${fLarga(BCR_PF.f)}`],
  "f-tarifa-luz": [pct(ENR.pct250), `del salario mínimo costaba en ${ENR.mes} la luz de una casa de Edenor o Edesur que consume 250 kWh por mes, sin impuestos ni subsidio`,
    `del salario mínimo, la luz de una casa que consume 250 kWh por mes`],
  "f-mujeres-congreso": [pct(MJC.total), `de las bancas del Congreso ocupaban mujeres el ${MJC.fecha}: ${pct(MJC.dip)} en Diputados y ${pct(MJC.sen)} en el Senado`,
    `de las bancas del Congreso, ocupadas por mujeres`],
  "f-transito": [n1(TRN.max_v), `muertes en siniestros viales por año cada 100.000 habitantes hubo en ${listaY(TRN.max)} de ${TRN.desde} a ${TRN.hasta}, ${TRN.max.length > 1 ? "las tasas más altas" : "la tasa más alta"}`,
    `muertes en siniestros viales por año cada 100.000 habitantes en ${listaY(TRN.max)}, ${TRN.max.length > 1 ? "las tasas más altas" : "la tasa más alta"}`],
  "f-causas-muerte": [pct(CMG[0].pct), `de las muertes del país de ${CM.desde} a ${CM.hasta} fueron por ${CM_FRASE[CMG[0].k]}, la primera causa`,
    `de las muertes del país, por ${CM_FRASE[CMG[0].k]}, la primera causa`],
  "f-causas-ranking": [pct(DM.top[0].pct), `de las muertes del país en ${DM.ult} fueron por ${dmMin(DM.top[0].lab)}, la causa más frecuente de la lista`,
    `de las muertes del país, por ${dmMin(DM.top[0].lab)}, la causa más frecuente`],
  "f-defunciones-siglo": [n0(DM.hist_ultimo), `muertes se registraron en el país en ${DM.hist_hasta}`, `muertes registradas en el país en ${DM.hist_hasta}`],
  "f-poco-precisas": [pct(DM.poco_pais), `de las muertes del país de ${DM.tri_desde} a ${DM.ult} se registró con una causa poco precisa`,
    "de las muertes del país, con una causa poco precisa"],
  "f-exportaciones": [n0(nv.ex_pc_pais), `dólares por habitante exportó el país en ${nv.ex_anio}`, "dólares por habitante, promedio del país"],
  "f-cobertura": [pct(nv.censo.sin_cobertura), `de las personas no tenía obra social, prepaga ni plan estatal de salud en el Censo 2022`,
    "de las personas del país no tenía obra social, prepaga ni plan estatal de salud en el Censo 2022"],
  "f-dengue": [fDg(DG.pais_100000_juntas), `casos confirmados de dengue cada 100.000 habitantes hubo en el país de la temporada ${DG.prov_desde} a la ${DG.temp}`,
    "casos de dengue cada 100.000 habitantes en el país"],
  "f-vacunas": [String(VC.bajo95_1), `de las 24 jurisdicciones vacunaron con la primera dosis de la triple viral a menos del 95% de los chicos de un año en ${VC.anio}`,
    "de las 24 jurisdicciones, debajo del 95% en la primera dosis"],
  "f-censo": [pct(nv.censo.cloaca), `de los hogares tenía desagüe a red cloacal en el Censo 2022`, "de los hogares del país tenía desagüe a red cloacal"],
  "f-internet": [n1(nv.in_pais), `accesos a internet fijo cada 100 hogares en todo el país, en el ${nv.in_trim}`, "accesos a internet fijo cada 100 hogares, en todo el país"],
  "f-extranjeros": [n1(nv.xt_pais), `personas nacidas en otro país con DNI argentino cada 100 habitantes, ${nv.xt_corte}`, "cada 100 habitantes, en todo el país"],
  "f-fiscal": [pct(R.fiscal.mediana), `fue la mediana de la parte de sus ingresos que las provincias y CABA recaudaron por su cuenta en ${R.fiscal.anio}` +
    (Object.keys(R.fiscal.atrasadas).length ? `, sin ${lista(Object.keys(R.fiscal.atrasadas))}` : "") + `: la mitad quedó por debajo y la otra mitad, por encima`],
  "f-empresas": [n0(EMR.total), `empleadores, entre empresas y entidades con personal, había en el país en ${EMR.mes}, cada uno contado una sola vez (${n1(EMR.pais_1000)} cada 1.000 habitantes)`,
    `en todo el país, ${n1(EMR.pais_1000)} cada 1.000 habitantes`],
  "f-dinamica-empresas": [n0(EM.ap), `empresas con empleados abrieron en ${EM.ult} y ${n0(EM.ci)} cerraron`, `abrieron en ${EM.ult} y ${n0(EM.ci)} cerraron`],
  "f-rotacion": [pct(RO.total), `de las personas asalariadas de los 31 aglomerados urbanos llevaba un año o menos en su empleo, entre el ${trim(RO.desde)} y el ${trim(RO.hasta)}`,
    "de los asalariados de 31 aglomerados urbanos llevaba un año o menos en su empleo"],
  "f-sube": [n2(su.total_millones),`millones de tarjetas SUBE distintas usadas en un día hábil típico de ${su.mes}`,
    `millones de tarjetas distintas en ${su.mes}, en colectivos, trenes, subtes y lanchas`],
  // E11: los casos resueltos, como el gráfico. Antes eran los fallos, que no están en el gráfico
  "f-corte-casos": [n0(R.justicia.corte.resueltos), `casos resolvió la Corte Suprema en ${R.justicia.corte.hasta}, con ${n0(R.justicia.corte.fallos)} fallos: un fallo puede cerrar varios casos iguales a la vez`,
    `casos resueltos en ${R.justicia.corte.hasta}`],
  "f-jueces-federales": [pct(R.justicia.federal.pct_sin_titular), `de los cargos de juez federal no tenía juez titular en ${R.justicia.federal.fecha}`,
    "de los cargos de juez federal, sin titular"],
  "f-fiscalias-federales": [n0(R.justicia.mp.fiscalias), `fiscalías federales funcionaban en ${R.justicia.mp.fecha}, junto con ${n0(R.justicia.mp.defensorias)} defensorías públicas oficiales`,
    `fiscalías federales en ${R.justicia.mp.fecha}`],
  "f-cortes-provinciales": [n0(R.justicia.prov.ministros), `ministras y ministros tenían los máximos tribunales de las provincias y de CABA al 31 de octubre de ${R.justicia.prov.anio}`,
    `ministras y ministros en los máximos tribunales de las provincias y de CABA`],
  "f-justicia-provincial": [n1(R.justicia.prov.pais.magistratura), `jueces cada 100.000 habitantes tenían las justicias de las provincias y de CABA al 31 de octubre de ${R.justicia.prov.anio}, contando la justicia de paz`,
    "jueces cada 100.000 habitantes, con la justicia de paz"],
  "f-anios-congreso": [`${n1(AC.top[0].total)} años`, `sumó ${AC.top[0].nombre} en el Congreso desde 1983, más que cualquier otra persona`,
    `sumó ${AC.top[0].nombre}, más que cualquier otra persona`],
};
enIngles("CLAVE", CLAVE);
if (IDIOMA === "en") EN.cubierto("CLAVE", [...document.querySelectorAll("article.ficha")].map(f => f.id).filter(id => CLAVE[id]));
/* "En cifras" (etapa 15, pedido del autor: todas las secciones con la misma cantidad de tarjetas que Trabajo y finanzas, del mismo
   ancho y llenando la fila, "siempre con valores que agreguen valor, no solo de relleno"). Cinco tarjetas en cada sección.
   EN_CIFRAS lleva las candidatas de cada sección en orden de prioridad: un id de ficha usa su cifra destacada (CLAVE) y un id que
   empieza con "x-" usa una cifra de EXTRA ([ficha a la que lleva, cifra, texto, y true si es la versión del país de un indicador
   provincial]). Sin una provincia elegida: las cuatro primeras y "Tu provincia" si la sección tiene datos por provincia (INDP), o las
   cinco primeras si no tiene. Con una provincia: sus indicadores primero y después las cifras del país que no los repiten, hasta cinco,
   con la bandera argentina para que se lean como del país. Todas salen de resumen, sin cifras escritas a mano, y sin suicidio. */
const ELU = R.elecciones.filter(x => x.vuelta > 0).at(-1);
const ESP_DIP = Object.keys(CG.dip).sort((a, b) => CG.dip[b] - CG.dip[a]);
const masMenos = (v, mas, menos) => v < 0 ? menos : mas;
const EXTRA = {
  // E11: el no convencional, como su serie y el texto. Antes la cifra era solo el shale
  "x-pet-shale": ["f-petroleo", pct(PG.pct_nc), `del petróleo de ${PG.mes} salió de pozos no convencionales, contra el ${pct(PG.pct_nc_ult)} en todo ${PG.anio_ult}. ` +
    `El shale fue el ${pct(PG.pct_shale)} y el resto, tight`],
  "x-pet-ytd": ["f-petroleo", pct(Math.abs(PG.ytd.pet.var)), `${PG.ytd.pet.var < 0 ? "cayó" : "creció"} la producción de petróleo entre enero y ${MESES[PG.ytd.pet.mes - 1]} de ${PG.ytd.pet.anio}, frente a los mismos meses de ${PG.ytd.pet.anio - 1}`],
  "x-vaca-muerta": ["f-hidro-provincias", pct(PG.vm_pct), `del petróleo del país salió de la formación Vaca Muerta entre ${PG.v_desde} y ${PG.v_hasta}`],
  "x-construccion-ytd": ["f-isac", pct(Math.abs(CN.isac_ytd.var)), `${CN.isac_ytd.var < 0 ? "cayó" : "creció"} la actividad de la construcción entre enero y ${MESES[CN.isac_ytd.mes - 1]} de ${CN.isac_ytd.anio}, frente a los mismos meses del año anterior`],
  "x-viviendas-construccion": ["f-vivienda", n0(CN.viv_abs.en_construccion), `viviendas estaban en construcción el día del Censo 2022, ${n1(VV.construccion_cada_1000)} cada 1.000`],
  "x-emp-top": ["f-empresas", n1(EMR.top_v), `empleadores con personal cada 1.000 habitantes tenía ${EMR.top} en ${EMR.mes}, la jurisdicción con más. ${EMR.low} tenía ${n1(EMR.low_v)}`],
  "x-emp-saldo": ["f-dinamica-empresas", `${EM.positivas} de 24`, `jurisdicciones abrieron más empresas de las que cerraron en ${EM.ult}. En el país abrieron ${n1(EM.te)} y cerraron ${n1(EM.ts)} de cada 100`],
  "x-emp-negativos": ["f-dinamica-empresas", n0(EM.anios_negativos), `años con más cierres que aperturas de empresas desde ${EM.ini}, entre ellos ${lista(EM.ultimos_negativos.map(String))}`],
  // Curiosidades se quedó con cuatro fichas (etapa 6: glaciares y clima pasaron a Naturaleza y ambiente): la quinta tarjeta
  "x-nombres-prov": ["f-nombres", `${cu.varon_prov_n} de 24`, `jurisdicciones donde ${cu.varon_prov} fue el nombre de varón más inscripto en ${cu.nom_anio}`],
  "x-hurtos": ["f-robos", n0(SG.hurtos), `hurtos registrados cada 100.000 habitantes en ${SG.anio}. En ${SG.anio - 1}, ${n0(SG.hurtos_ant)}`],
  "x-primer-pais": ["f-nacidos-otro-pais", pct(MGC.paises[0][2]), `de las personas nacidas en otro país que vivían en la Argentina en 2022 había ` +
    `nacido en ${MGC.paises[0][0]}`],
  "x-inflacion-mes": ["f-inflacion", pct(EIP.mensual), `subieron los precios al consumidor en ${EIP.mes} frente al mes anterior, según el INDEC`],
  "x-indigencia": ["f-pobreza", pct(R.pobreza.ind), `de las personas de los 31 aglomerados urbanos estaba bajo la línea de indigencia en el ${R.pobreza.sem}`],
  "x-ev-brecha": ["f-esperanza", `${n1(nv.ev_m - nv.ev_v)} años`, `más es la esperanza de vida al nacer de las mujeres que la de los varones: ${n1(nv.ev_m)} contra ${n1(nv.ev_v)} años en ${nv.ev_anio}`],
  "x-mi-reducibles": ["f-causas-infantiles", pct(R.mi_causas.reducibles.neonatal), `de las muertes de menores de 28 días de ${R.mi_causas.reducibles.anio} eran reducibles con prevención, diagnóstico o tratamiento oportunos`],
  "x-mi-inicio": ["f-mortalidad", n1(mo.tasa_inicio), `muertes de menores de un año cada 1.000 nacidos vivos en ${mo.anio_inicio}. En ${mo.anio}, ${n1(mo.tasa)}`],
  "x-aprender-len": ["f-aprender", pct(ap.len), `de los estudiantes de 6° grado alcanzó un nivel satisfactorio o avanzado en lengua en Aprender ${ap.anio}`, true],
  "x-aprender-debajo": ["f-aprender", pct(ap.mat_debajo), `de los estudiantes de 6° grado quedó por debajo del nivel básico en matemática en Aprender ${ap.anio}`],
  "x-nacimientos": ["f-nacimientos", n0(nac.n_ult), `nacimientos se registraron en ${nac.anio_ult}, ${pct(Math.abs(nac.caida))} menos que en ${nac.anio_pico}`],
  "x-edad-mediana": ["f-piramide", `${PI.edad_mediana_hoy} años`, `es la edad mediana de la población en ${PI.anio}. En ${PI.anio_fin} será de ${PI.edad_mediana_fin}, según las proyecciones del INDEC`],
  "x-vejez": ["f-envejecimiento", n1(EV.hoy), `personas de 65 años o más por cada 100 de 15 a 64 en ${EV.anio}. En ${EV.anio_fin} serán ${n1(EV.fin)}`],
  "x-jubilaciones": ["f-envejecimiento", n2(JU.ratio), `aportantes por cada jubilación o pensión de ANSES en ${JU.mes ? MESES[JU.mes - 1] + " de " : ""}${JU.anio}. En ${JU.max_anio} eran ${n2(JU.max)}`],
  "x-balotaje": ["f-elecciones", pct(ELU.pct_ganador), `de los votos positivos obtuvo la fórmula encabezada por ${ELU.ganador} en ${ELU.vuelta === 2 ? "la segunda vuelta" : "la primera vuelta"} de ${ELU.anio}` +
    (ELU.vuelta === 2 ? `, y ${pct(100 - ELU.pct_ganador)} la de ${ELU.candidatos.find(c => c.c !== ELU.ganador).c}` : "") + (ELU.provisorio ? ". Datos del escrutinio provisorio" : "")],
  "x-representacion": ["f-representacion", `${n1(CG.rep_max_v / CG.rep_min_v)} veces`, `más habitantes por banca de diputado hay en ${CG.rep_max} (${n0(CG.rep_max_v)}) que en ${CG.rep_min} (${n0(CG.rep_min_v)}), con la población de ${CG.anio}`],
  "x-congreso": ["f-congreso", `${CG.dip[ESP_DIP[0]]} de ${CG.n_dip}`, `bancas de Diputados tenía ${ESP_TXT[ESP_DIP[0]]} al ${fLarga(CG.fecha)}, más que cualquier otro espacio. Le seguía ${ESP_TXT[ESP_DIP[1]]}, con ${CG.dip[ESP_DIP[1]]}`],
  "x-atn": ["f-atn", n0(TRR.n_atn_ult), `provincias recibieron Aportes del Tesoro Nacional (ATN) en ${TRR.ult}, por ${milM(TRR.atn_ult)} de pesos. La ley no fija una fórmula para repartirlos`],
  "x-presidentes": ["f-presidentes", `${PRR.amba} de ${PRR.n}`, `presidentes desde 1983, contando a los interinos de 2001, nacieron en el Área Metropolitana de Buenos Aires (AMBA), donde vive el ${pct(PRR.amba_pob)} de la población`],
  // fichas unidas (R7): la cifra destacada de la ficha que se fue, como tarjeta de la que quedó
  "x-sube-trenes": ["f-sube", `${n0(su.tren_miles)} mil`, `tarjetas SUBE usadas en trenes en un día hábil típico de ${su.mes}`],
  "x-parque-top": ["f-visitas", n0(vpq.top_v), `visitas recibió ${vpq.top}, el parque nacional más visitado en ${vpq.ult}`],
  "x-ocupados-construccion": ["f-empleo-construccion", pct(VV.pct_ocupados_construccion), `de las personas ocupadas trabajaba en la construcción en el Censo 2022, con o sin registro`],
  "x-sube-var": ["f-sube", pct(Math.abs(su.var_anual)), `${masMenos(su.var_anual, "más", "menos")} tarjetas SUBE se usaron en un día hábil típico de ${su.mes} que en ${su.mes_prev}`],
  "x-hogares-crec": ["f-hogares", sg(e.crec_res), `creció la demanda eléctrica de los hogares entre ${e.anio_ini} y ${e.anio_ult}. La del resto de los usuarios, ${sg(e.crec_resto)}`],
  "x-demanda-ytd": R.ytd?.demanda && ["f-hogares", sg(R.ytd.demanda.var), `${masMenos(R.ytd.demanda.var, "creció", "cayó")} la demanda eléctrica entre enero y ${MESES[R.ytd.demanda.mes - 1]} de ${R.ytd.demanda.anio}, frente a los mismos meses de ${R.ytd.demanda.anio - 1}`],
  "x-demanda-total": ["f-hogares", n0(e.gwh_ult), `gigavatios hora de electricidad se demandaron en el país en ${e.anio_ult}`],
  "x-turistas-doce": ["f-receptivo", pct(Math.abs(tu.doce_var)), `${masMenos(tu.doce_var, "más", "menos")} turistas no residentes llegaron en los doce meses hasta ${tu.doce_hasta} que en los doce anteriores${tu.provisorio ? ". Datos provisorios" : ""}`],
  "x-hoteles-nr": ["f-hoteles", pct(tu.eoh_nr_pct), `de los viajeros hospedados en hoteles y parahoteles en ${tu.eoh_anio} no residía en el país`],
};
// en inglés, las cifras de las tarjetas extra (scripts/en/comun.js): pintarCifras controla que estén las de la página
enIngles("EXTRA", EXTRA);
const EN_CIFRAS = {
  construccion: ["f-isac", "f-empleo-construccion", "f-costo", "f-vivienda", "x-construccion-ytd", "x-ocupados-construccion", "x-viviendas-construccion", "f-insumos"],
  trabajo: ["f-empleo", "f-salarios", "f-rotacion", "f-exportaciones"],
  economia: ["f-inflacion", "x-inflacion-mes", "f-canastas", "f-salario-real", "f-emae", "f-supermercados"],
  empresas: ["f-empresas", "x-emp-top", "f-dinamica-empresas", "x-emp-saldo", "x-emp-negativos"],
  pobreza: ["f-pobreza", "x-indigencia", "f-censo", "f-internet"],
  salud: ["f-esperanza", "x-ev-brecha", "f-causas-muerte", "f-mortalidad", "x-mi-reducibles", "x-mi-inicio"],
  // Seguridad (etapa 23): tiene datos por provincia (homicidios y robos) y suma la tarjeta "Tu provincia"
  seguridad: ["f-homicidios", "f-robos", "x-hurtos", "f-carceles", "f-delitos"],
  educacion: ["f-aprender", "f-salario-docente", "f-inversion-educativa", "f-escolarizacion", "x-aprender-len", "f-pisa", "x-aprender-debajo"],
  externo: ["f-balanza", "f-exporta-rubros", "f-importaciones", "f-reservas-bcra", "f-riesgo-pais", "f-destinos", "f-cuenta-corriente"],
  poblacion: ["x-nacimientos", "f-poblacion-proy", "x-edad-mediana", "x-vejez", "x-jubilaciones", "f-adolescentes"],
  gobierno: ["f-cuentas-nacion", "f-recaudacion", "f-deuda", "f-empleo-publico", "f-impuestos-provinciales", "f-fiscal"],
  migraciones: ["f-nacidos-otro-pais", "x-primer-pais", "f-radicaciones", "f-argentinos-exterior", "f-migracion-interna", "f-migracion-historia"],
  politica: ["x-balotaje", "x-representacion", "x-congreso", "x-atn", "x-presidentes"],
  justicia: ["f-corte-casos", "f-jueces-federales", "f-fiscalias-federales", "f-cortes-provinciales", "f-justicia-provincial"],
  movilidad: ["f-sube", "f-combustibles", "f-red-vial", "f-trenes-pasajeros", "f-patentes", "x-sube-var"],
  // Energía y Petróleo y gas, en dos páginas desde la etapa 22: Energía tiene datos por provincia (la electricidad y el gas de los
  // hogares) y suma la tarjeta "Tu provincia", Petróleo y gas no
  energia: ["f-hogares", "f-electricidad-provincias", "x-demanda-ytd", "f-gas-hogares", "f-subsidios", "x-hogares-crec", "f-gas-consumo",
    "f-meses", "x-demanda-total"],
  petroleo: ["f-petroleo", "f-gas", "x-pet-shale", "f-reservas", "f-hidro-provincias", "x-vaca-muerta", "f-mundo-petroleo", "f-balanza-energetica",
    "f-pozos", "f-regalias", "f-empleo-hidro"],
  turismo: ["f-receptivo", "x-turistas-doce", "f-hoteles", "f-eti", "x-hoteles-nr"],
  naturaleza: ["f-protegida", "f-parques", "f-visitas", "f-pesca", "f-especies", "x-parque-top", "f-pesca-rio", "f-soja", "f-clima", "f-glaciares", "f-ant-bases", "f-ant-tratado"],
  curiosidades: ["f-nombres", "x-nombres-prov", "f-carne", "f-vino", "f-yerba", "f-origen-cafe-yerba", "f-yerba-exportacion", "f-yerba-paises"],
};
const esc = t => String(t).replace(/[&<>"]/g, c => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;"})[c]);
// nombre de una provincia con su bandera (tablas, listas, buscador, migas)
function conBandera(c, nombre) { return `<span class="con-bandera">${bandera(c)}<span>${esc(nombre)}</span></span>`; }
const nTabla = loc.format(",.2~f");
// Tabla de la ficha dentro de la tarjeta (idea de USAFacts), con las mismas filas que el CSV
// "Ver tabla" de una ficha con una tabla larga de varias series (etapa 41): solo la serie elegida, del mes más reciente al más viejo
const TABLA_VISTA = {
  // f-cumbres: la tabla del IGN como la publica, sin los ids del dibujo
  "f-cumbres": t => t.map(r => ({cumbre: r.nombre_ign, provincia: r.provincia, altura_m: r.altura_m})),
  "f-bcra": t => {
    // los encabezados llevan el nombre de la variable: los arma la parte de la página (TXP.economia, en inglés con EN.colYa)
    const v = bcrVar(), filas = t.filter(r => r.id === v.id).reverse(), L = TXP.economia, NOM = L.bcrCols(v);
    const cols = Object.keys(NOM).filter(c => filas.some(r => r[c] != null));
    return filas.map(r => ({mes: r.mes, [L.bcrColValor(v)]: bcrValor(r), ...Object.fromEntries(cols.map(c => [NOM[c], r[c]]))}));
  }
};
// la tabla de una ficha de TABLA_PROPIA: puede no tener filas (por ejemplo, una votación del Senado sin acta nominal)
function tablaPropia(filas, ficha) {
  return filas.length ? tablaDatos(filas, ficha) : `<p class="tabla-nota">${tr("No hay filas para lo elegido en el gráfico.")}</p>`;
}
function tablaDatos(filas, ficha = "") {
  const MAX = 300, todas = Object.keys(filas[0]);
  const cols0 = todas.includes("territorio") ? ["territorio", ...todas.filter(c => c !== "territorio" && c !== "codigo_indec")] : todas;
  // en inglés, sin la clave de un país o de una zona cuando la tabla trae su nombre al lado ("brasil" junto a "Brazil": Sector externo)
  const cols = IDIOMA === "en" ? cols0.filter(c => !todas.includes(c + "_nombre")) : cols0;
  const anio = c => filas.every(r => r[c] == null || (Number.isInteger(r[c]) && r[c] >= 1800 && r[c] <= 2100));
  const num = Object.fromEntries(cols.map(c => [c, filas.some(r => typeof r[c] === "number")]));
  const v0 = (r, c) => r[c] == null ? "" : typeof r[c] === "number" ? (anio(c) ? String(r[c]) : nTabla(r[c])) : Array.isArray(r[c]) ? r[c].join(", ") : typeof r[c] === "object" ? JSON.stringify(r[c]) : r[c];
  // en inglés, los encabezados y los textos de las celdas pasan por EN.col y EN.celda (los números y los códigos quedan como están)
  // (los sí y no de una tabla, "Yes" y "No": en castellano siguen saliendo "true" y "false")
  const v = IDIOMA === "en" ? (r, c) => typeof r[c] === "string" ? EN.celda(c, r[c], ficha) : typeof r[c] === "boolean" ? EN.val(r[c] ? "True" : "False") : v0(r, c) : v0;
  // Resaltado (etapa 16, idea de un tablero que compartió el autor): en cada columna de números, el 20% más alto en azul y negrita y lo
  // que queda debajo de la mitad en gris, para leer la tabla sin el gráfico. Se calcula sobre las filas que se ven, sin el total del país.
  // No va en las fichas de suicidio (nada que se lea como ranking), en la de votos por espacio (paso 5: cuentas de leyes y espacios de
  // distinto tamaño, que no se comparan entre sí) ni en columnas de años, meses, códigos, edades o coordenadas
  const vistas = filas.slice(0, MAX), esTotal = r => r.codigo_indec === "00" || /^total/i.test(String(r.territorio || ""));
  const corte = {};
  if (!/suicid|f-muertes|f-edad|f-votaciones/.test(ficha)) cols.forEach(c => {
    if (!num[c] || anio(c) || /^(codigo_indec|anio|mes|semestre|trimestre|t|orden|edad|lat|lng)$/.test(c)) return;
    const xs = vistas.filter(r => !esTotal(r) && typeof r[c] === "number").map(r => r[c]).sort(d3.ascending);
    if (xs.length >= 6 && new Set(xs).size > 2) corte[c] = [d3.quantile(xs, .8), d3.quantile(xs, .5)];
  });
  const clase = (r, c) => !corte[c] || typeof r[c] !== "number" || esTotal(r) ? "" : r[c] >= corte[c][0] ? " q-alto" : r[c] < corte[c][1] ? " q-bajo" : "";
  const nombreTabla = esc(document.getElementById(ficha)?.querySelector("h2, h3")?.textContent || tr("Datos"));
  return `<div class="tabla-desliza" tabindex="0" role="region" aria-label="${tr("Tabla: ")}${nombreTabla}"><table class="tabla-areas"><caption class="solo-lector">${nombreTabla}</caption><thead><tr>${cols.map(c => `<th${num[c] ? ' class="n"' : ""}>${esc(IDIOMA === "en" ? EN.col(c, ficha) : c.replace(/_/g, " "))}</th>`).join("")}</tr></thead><tbody>` +
    vistas.map(r => `<tr${prov && r.codigo_indec === prov ? ' class="elegida"' : ""}>${cols.map(c => `<td${num[c] ? ` class="n${clase(r, c)}"` : ""}>${
      CELDA_PROPIA[ficha]?.[c] && r[c] ? CELDA_PROPIA[ficha][c](r[c], r) : c === "territorio" && (NOMBRES[r.codigo_indec] || r.codigo_indec === "00") ? conBandera(r.codigo_indec, v(r, c)) : esc(v(r, c))}</td>`).join("")}</tr>`).join("") +
    `</tbody></table></div><p class="tabla-nota">${IDIOMA === "en" ? EN.f.notaTabla(filas.length, MAX, Object.keys(corte).length > 0) : (filas.length > MAX ? `Primeras ${MAX} filas de ${n0(filas.length)}. ` : "") + "La tabla completa está en el CSV." +
    (Object.keys(corte).length ? ` En cada columna de números, en azul y negrita el 20% de los valores más altos y en gris los que quedan debajo de la mitad${filas.length > MAX ? " (entre las filas que se ven)" : ""}.` : "")}</p>`;
}
// Imagen de la ficha: título, cifra destacada, leyenda, gráfico, texto y fuente en un PNG de doble resolución (desde la etapa 37 el texto
// va después del gráfico, como en la página, salvo en las fichas de suicidio)
const svgUnico = f => { const v = [...f.querySelectorAll(".grafico svg")].filter(s => s.getBoundingClientRect().width > 0 && s.viewBox?.baseVal?.width); return v.length === 1 ? v[0] : null; };
// lo que entra en "Descargar imagen": el SVG del gráfico o, si no hay uno solo, varios SVG con su título (los dos hemiciclos de los
// legisladores) o un canvas (el relieve de las cumbres). Hasta el 2 de diciembre de 2026 era solo el SVG, y esas fichas no tenían imagen
// (pedido del autor: "quiero que las imágenes de los gráficos se puedan descargar"). El mapa de suicidios por provincia no se descarga: se
// lee como un ranking (temas sensibles, CLAUDE.md)
const SIN_IMAGEN = new Set(["f-suicidio-prov"]);
const fuenteImagen = f => {
  if (SIN_IMAGEN.has(f.id)) return null;
  // un gráfico hecho con botones y fotos (los tableros de Deportes, 18 de diciembre de 2026) dice cómo se dibuja su imagen: una función que
  // recibe un lugar vacío y hace ahí el SVG de lo que se ve
  const propio = [...f.querySelectorAll(".grafico[data-g]")].find(g => g.paraImagen && g.getClientRects().length);
  if (propio) return {dibujo: propio.paraImagen, en: propio.parentElement};
  const s = svgUnico(f); if (s) return {svgs: [s]};
  const vis = e => e.getBoundingClientRect().width > 0;
  const svgs = [...f.querySelectorAll(".grafico svg")].filter(x => vis(x) && x.viewBox?.baseVal?.width);
  if (svgs.length > 1 && svgs.every(x => x.closest(".grafico figure"))) return {svgs};
  const cvs = [...f.querySelectorAll(".grafico canvas")].filter(vis);
  return !svgs.length && cvs.length === 1 ? {canvas: cvs[0]} : null;
};
// Leyendas de la imagen: las claves de color que la ficha muestra en HTML, fuera del SVG (.pol-ley y las de Cruces y del índice), y las
// líneas "En verde…, en rojo…" (.clave-color). Van justo arriba del gráfico, con la letra, los colores y las separaciones de la página
const LEY_IMG = ".pol-ley, .clave-color, .cx-leyenda, .ix-leyenda";
// los anchos de letra que entiende el canvas (fontStretch), con su valor del eje wdth
const ESTIRAR = {"ultra-condensed": 50, "extra-condensed": 62.5, condensed: 75, "semi-condensed": 87.5, normal: 100, "semi-expanded": 112.5,
  expanded: 125, "extra-expanded": 150, "ultra-expanded": 200};
// el texto de un elemento en trozos (las palabras y, aparte, los espacios), cada uno con su letra, su tamaño y su color. El canvas no toma
// font-variation-settings: el ancho ("wdth", el de la cifra destacada es 45) va con el fontStretch más cercano, y el tamaño óptico
// ("opsz" 144) se logra escribiendo a ese tamaño y achicando con `escala`, con el espaciado entre letras corregido por lo mismo
function trozosLey(el) {
  const r = [], tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n; (n = tw.nextNode());) {
    const cs = getComputedStyle(n.parentElement), fs = parseFloat(cs.fontSize);
    const ejes = Object.fromEntries([...cs.fontVariationSettings.matchAll(/"(\w{4})" (-?[\d.]+)/g)].map(m => [m[1], +m[2]]));
    const opsz = ejes.opsz || fs, wdth = ejes.wdth || 100, escala = fs / opsz;
    const estira = Object.keys(ESTIRAR).reduce((a, k) => Math.abs(ESTIRAR[k] - wdth) < Math.abs(ESTIRAR[a] - wdth) ? k : a);
    const ls = `${(parseFloat(cs.letterSpacing) || 0) / escala}px`;
    n.textContent.split(/(\s+)/).filter(Boolean).forEach(t => r.push({t, fs, font: `${cs.fontWeight} ${opsz}px ${cs.fontFamily}`, c: cs.color, estira, ls, escala}));
  }
  return r;
}
// el ancho de un trozo, con su letra como se ve en la página
const anchoTrozo = (med, p) => { med.font = p.font; med.fontStretch = p.estira; med.letterSpacing = p.ls; return med.measureText(p.t).width * p.escala; };
// reparte los trozos en renglones de hasta `ancho` píxeles: el primero sigue desde x y los demás empiezan en x0. Solo corta en los
// espacios, así "En verde" y la coma que lo sigue no se separan
function renglonesLey(med, tr, x, x0, ancho, lh) {
  const ops = []; let y = 0, esp = 0, pal = [];
  const poner = () => {
    const an = d3.sum(pal, p => p.an);
    if (x > x0 && x + esp + an > ancho) { x = x0; y += lh; } else if (x > x0) x += esp;
    // r es el borde de arriba del renglón: lo usa la cifra destacada, que se escribe sobre la línea de base
    pal.forEach(p => { ops.push({...p, x, y: y + (lh - p.fs) / 2, r: y}); x += p.an; });
    pal = []; esp = 0;
  };
  tr.forEach(p => {
    const an = anchoTrozo(med, p);
    if (p.t.trim()) pal.push({...p, an}); else { if (pal.length) poner(); esp += an; }
  });
  if (pal.length) poner();
  return {ops, x, alto: y + lh, varios: y > 0};
}
// una leyenda lista para dibujar: los textos, los cuadraditos de color y su alto. En las de claves sueltas (las que usan flex) cada clave
// va entera, como en la página, y la que no entra pasa a la fila siguiente. Las demás (.clave-color) son un párrafo que se corta en renglones
function leyendaImg(med, ley, ancho) {
  const cs = getComputedStyle(ley), lh = c => parseFloat(c.lineHeight) || parseFloat(c.fontSize) * 1.2;
  if (!cs.display.includes("flex")) return {...renglonesLey(med, trozosLey(ley), 0, 0, ancho, lh(cs)), cuad: []};
  const gx = parseFloat(cs.columnGap) || 0, gy = parseFloat(cs.rowGap) || 0, ops = [], cuad = [];
  let x = 0, y = 0, fila = 0;
  [...ley.children].filter(it => it.getClientRects().length && it.textContent.trim()).forEach(it => {
    const i = it.querySelector("i"), csI = i && getComputedStyle(i), caja = i?.getBoundingClientRect(), csIt = getComputedStyle(it), tr = trozosLey(it);
    // del borde izquierdo del cuadradito al texto: su ancho y la separación (gap en .pol-ley, margen en las de Cruces y del índice)
    const sep = i ? caja.width + (parseFloat(csIt.columnGap) || 0) + (parseFloat(csI.marginRight) || 0) : 0;
    const an = sep + d3.sum(tr, p => anchoTrozo(med, p));
    if (x > 0 && x + an > ancho) { x = 0; y += fila + gy; fila = 0; }
    const r = renglonesLey(med, tr, x + sep, x + sep, ancho, lh(csIt)), rad = csI?.borderTopLeftRadius;
    r.ops.forEach(o => ops.push({...o, y: o.y + y}));
    if (i) cuad.push({x, y: y + (r.alto - caja.height) / 2, w: caja.width, h: caja.height, fondo: csI.backgroundColor, borde: csI.borderTopColor,
      b: ["Top", "Right", "Bottom", "Left"].map(k => parseFloat(csI[`border${k}Width`]) || 0),
      radio: rad.endsWith("%") ? parseFloat(rad) / 100 * Math.min(caja.width, caja.height) : parseFloat(rad) || 0});
    fila = Math.max(fila, r.alto);
    // una clave que ocupó más de un renglón se queda con su fila
    x = r.varios ? ancho : r.x + gx;
  });
  return {ops, cuad, alto: y + fila};
}
// dibuja una leyenda de leyendaImg desde (x0, y0). El cuadradito toma la forma que tiene en la página: con borde (el círculo hueco de las
// votaciones) se pinta el borde y adentro el fondo, y con alto 0 queda solo el borde de arriba, como una línea
function dibujarLey(ctx, l, x0, y0) {
  const transp = c => /^(transparent|rgba\(.*,\s*0\))$/.test(c);
  const caja = (x, y, w, h, r) => {
    if (w <= 0 || h <= 0) return;
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); else ctx.rect(x, y, w, h); ctx.fill();
  };
  l.cuad.forEach(q => {
    const x = x0 + q.x, y = y0 + q.y, [bt, br, bb, bl] = q.b;
    if (bt || br || bb || bl) {
      ctx.fillStyle = q.borde; caja(x, y, q.w, q.h, q.radio);
      ctx.fillStyle = transp(q.fondo) ? css("--bg") : q.fondo; caja(x + bl, y + bt, q.w - bl - br, q.h - bt - bb, Math.max(0, q.radio - Math.max(...q.b)));
    } else if (!transp(q.fondo)) { ctx.fillStyle = q.fondo; caja(x, y, q.w, q.h, q.radio); }
  });
  l.ops.forEach(o => {
    ctx.save(); ctx.font = o.font; ctx.fontStretch = o.estira; ctx.letterSpacing = o.ls; ctx.textBaseline = o.bl || "top"; ctx.fillStyle = o.c;
    ctx.translate(x0 + o.x, y0 + o.y); ctx.scale(o.escala, o.escala); ctx.fillText(o.t, 0, 0); ctx.restore();
  });
}
// la cifra destacada (.clave): el número y su frase en una fila, con la base de la letra alineada como en la página, y la frase abajo si no
// entran juntos. Se escriben sobre la línea de base porque el número y la frase tienen tamaños distintos
function claveImg(med, el, ancho) {
  const cs = getComputedStyle(el), gx = parseFloat(cs.columnGap) || 0, gy = parseFloat(cs.rowGap) || 0, ops = [];
  const partes = [...el.children].filter(e => e.getClientRects().length && e.textContent.trim()).map(e => {
    const c = getComputedStyle(e), tr = trozosLey(e), p = tr.find(q => q.t.trim()), lh = parseFloat(c.lineHeight) || p.fs * 1.2;
    anchoTrozo(med, p); const m = med.measureText(p.t), a = (m.fontBoundingBoxAscent ?? m.actualBoundingBoxAscent) * p.escala;
    const d = (m.fontBoundingBoxDescent ?? m.actualBoundingBoxDescent) * p.escala;
    // del borde de arriba de cada parte a la base de su primer renglón, como lo reparte el navegador
    return {tr, lh, base: (lh + a - d) / 2, tope: parseFloat(c.maxWidth) || Infinity, an: d3.sum(tr, q => anchoTrozo(med, q))};
  });
  if (!partes.length) return null;
  let x = 0, y = 0, fila = [];
  const cerrar = () => {
    const B = d3.max(fila, p => p.base); let alto = 0;
    fila.forEach(p => {
      const arriba = B - p.base;
      p.ren.ops.forEach(o => ops.push({...o, bl: "alphabetic", y: y + arriba + o.r + p.base}));
      alto = Math.max(alto, arriba + p.ren.alto);
    });
    y += alto + gy; x = 0; fila = [];
  };
  partes.forEach(p => {
    const an = Math.min(p.an, p.tope);
    if (fila.length && x + an > ancho) cerrar();
    p.ren = renglonesLey(med, p.tr, x, x, Math.min(ancho, x + p.tope), p.lh); fila.push(p); x += an + gx;
  });
  cerrar();
  return {ops, cuad: [], alto: y - gy};
}
// un SVG de la página como imagen, con los estilos que se ven escritos en cada elemento (la hoja de estilos no viaja con él)
async function svgImagen(svg, urls) {
  const vb = svg.viewBox.baseVal, w = vb.width, h = vb.height;
  const clon = svg.cloneNode(true), orig = [svg, ...svg.querySelectorAll("*")], copia = [clon, ...clon.querySelectorAll("*")];
  const P = ["fill", "fill-opacity", "stroke", "stroke-width", "stroke-dasharray", "stroke-opacity", "stroke-linejoin", "stroke-linecap", "paint-order",
    "opacity", "font-family", "font-size", "font-weight", "text-anchor", "dominant-baseline", "letter-spacing"];
  orig.forEach((n, i) => { const cs = getComputedStyle(n); copia[i].setAttribute("style", P.map(k => `${k}:${cs.getPropertyValue(k)}`).join(";")); });
  clon.setAttribute("xmlns", "http://www.w3.org/2000/svg"); clon.setAttribute("width", w); clon.setAttribute("height", h);
  await Promise.all([...clon.querySelectorAll("image")].map(async im => {
    const b = await (await fetch(im.getAttribute("href"))).blob();
    im.setAttribute("href", await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); }));
  }));
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clon)], {type: "image/svg+xml;charset=utf-8"}));
  urls.push(url);
  const img = new Image();
  await new Promise((ok, mal) => { img.onload = ok; img.onerror = mal; img.src = url; });
  return {img, w, h};
}
// las leyendas que están en el mismo bloque que varios SVG (las de los hemiciclos de legisladores)
const leyesDeBloque = fu => {
  if (!fu.svgs || fu.svgs.length < 2) return [];
  const bloque = fu.svgs[0].closest("figure").parentElement;
  return [...bloque.querySelectorAll(LEY_IMG)].filter(e => e.getClientRects().length && e.textContent.trim());
};
// el gráfico de la ficha en una sola imagen: el SVG, el canvas, o varios SVG en el lugar que ocupan en la página con el título de cada uno
async function graficoImagen(fu, urls) {
  if (fu.dibujo) {
    // fuera de la pantalla, con un ancho fijo: la imagen sale igual desde el celular y desde la computadora
    const caja = document.createElement("div");
    caja.className = "grafico"; caja.setAttribute("aria-hidden", "true"); caja.style.cssText = "position:absolute;left:-9999px;top:0;width:680px";
    fu.en.appendChild(caja);
    try { fu.dibujo(caja); return await svgImagen(caja.querySelector("svg"), urls); } finally { caja.remove(); }
  }
  if (fu.canvas) {
    // sin las filas vacías de arriba y de abajo: el relieve de las cumbres reserva lugar para girar y quedaba un hueco en blanco
    const c = fu.canvas, E = c.width / c.clientWidth, px = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    const llena = y => { for (let i = y * c.width * 4 + 3, fin = i + c.width * 4; i < fin; i += 4) if (px[i] > 8) return true; return false; };
    let y0 = 0, y1 = c.height - 1;
    while (y0 < y1 && !llena(y0)) y0++;
    while (y1 > y0 && !llena(y1)) y1--;
    y0 = Math.max(0, y0 - Math.round(8 * E)); y1 = Math.min(c.height - 1, y1 + Math.round(8 * E));
    const r = document.createElement("canvas"); r.width = c.width; r.height = y1 - y0 + 1;
    r.getContext("2d").drawImage(c, 0, y0, c.width, r.height, 0, 0, c.width, r.height);
    return {img: r, w: c.clientWidth, h: r.height / E};
  }
  if (fu.svgs.length === 1) return svgImagen(fu.svgs[0], urls);
  const caja = e => e.getBoundingClientRect();
  const piezas = await Promise.all(fu.svgs.map(async s => ({r: caja(s), cab: s.closest("figure").querySelector("h2, h3, h4, figcaption"), ...(await svgImagen(s, urls))})));
  // las leyendas de ese bloque (la de cada hemiciclo, debajo del suyo) van en su lugar, y no todas juntas arriba del gráfico
  const leys = leyesDeBloque(fu);
  const rects = piezas.flatMap(p => [p.r, p.cab ? caja(p.cab) : null]).concat(leys.map(caja)).filter(Boolean);
  const x0 = d3.min(rects, r => r.left), y0 = d3.min(rects, r => r.top), w = d3.max(rects, r => r.right) - x0, h = d3.max(rects, r => r.bottom) - y0;
  const E = 2, cv = document.createElement("canvas"); cv.width = Math.ceil(w * E); cv.height = Math.ceil(h * E);
  const ctx = cv.getContext("2d"); ctx.scale(E, E); ctx.textBaseline = "top";
  piezas.forEach(p => {
    ctx.drawImage(p.img, p.r.left - x0, p.r.top - y0, p.r.width, p.r.height);
    if (!p.cab) return;
    const c = getComputedStyle(p.cab), rc = caja(p.cab), fs = parseFloat(c.fontSize), lh = parseFloat(c.lineHeight) || fs * 1.2;
    const al = c.textAlign === "center" ? "center" : ["right", "end"].includes(c.textAlign) ? "right" : "left";
    ctx.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; ctx.fillStyle = c.color; ctx.textAlign = al;
    ctx.fillText(p.cab.textContent.trim(), (al === "center" ? rc.left + rc.width / 2 : al === "right" ? rc.right : rc.left) - x0, rc.top - y0 + (lh - fs) / 2);
  });
  const med = document.createElement("canvas").getContext("2d");
  leys.forEach(e => { const r = caja(e); ctx.textAlign = "left"; dibujarLey(ctx, leyendaImg(med, e, r.width), r.left - x0, r.top - y0); });
  return {img: cv, w, h};
}
async function imagenFicha(f) {
  // se vuelve a dibujar sin animación para no capturar barras o líneas a medio camino. Un canvas (el relieve de las cumbres) no: al
  // volver a armarlo, su relieve llega después
  const fu0 = fuenteImagen(f); if (!fu0) return;
  const gr = fu0.svgs?.[0].closest(".grafico[data-g]");
  if (gr && DIB[gr.dataset.g]) DIB[gr.dataset.g](false);
  const fu = fuenteImagen(f); if (!fu) return;
  const urls = [], {img, w, h} = await graficoImagen(fu, urls);
  const E = 2, pad = 32, W = Math.max(w, 600) + pad * 2, F = css("--f") || "Roboto, Verdana, sans-serif";
  const med = document.createElement("canvas").getContext("2d");
  const envolver = (t, font) => {
    med.font = font; const lin = []; let l = "";
    t.split(/\s+/).filter(Boolean).forEach(p => { const n = l ? l + " " + p : p; if (l && med.measureText(n).width > W - pad * 2) { lin.push(l); l = p; } else l = n; });
    if (l) lin.push(l); return lin;
  };
  const fT = `600 24px ${F}`, fS = `400 15px ${F}`, fL = `400 15px ${F}`, fP = `400 12px ${F}`;
  const tit = envolver(f.querySelector("h2, h3").textContent, fT), lead = envolver(f.querySelector(".lead")?.textContent || "", fL);
  // con el título como pregunta (etapa 35), la descripción con el período va debajo
  const sub = envolver(f.querySelector(".ficha-sub")?.textContent || "", fS);
  // la fuente termina en un punto desde que dice cada cuánto se actualiza (etapa 27): sin repetirlo, y sin los enlaces "Cómo se calcula"
  // (paso 5) y "de dónde sale" (D6), que en la imagen no llevan a ningún lado
  const fuente = f.querySelector(".pie > span")?.cloneNode(true);
  fuente?.querySelector(".pie-enlaces")?.remove();
  const pieL = envolver(`${(fuente?.textContent || "").trim().replace(/\.$/, "")}. Datina, ${location.host}${location.pathname}#${f.id}`, fP);
  // las leyendas que se ven en la ficha, leídas después de volver a dibujar el gráfico: así quedan al día con la medida elegida
  const enBloque = leyesDeBloque(fu);
  const leyes = [...f.querySelectorAll(LEY_IMG)].filter(e => e.getClientRects().length && e.textContent.trim() && !enBloque.includes(e)).map(e => leyendaImg(med, e, W - pad * 2))
    .filter(l => l.ops.length), eLey = parseFloat(css("--e-3")), altoLey = d3.sum(leyes, l => l.alto + eLey);
  // la cifra destacada, debajo de la descripción como en la página. Las fichas de suicidio no tienen, y con la vista OCDE no va porque el
  // gráfico ya no muestra lo que dice la cifra (pedido del autor, 14/10/2026)
  const ce = f.querySelector(".clave"), clave = ce?.getClientRects().length && !(gr && VISTA[gr.dataset.g]) ? claveImg(med, ce, W - pad * 2) : null;
  const altoClave = clave ? clave.alto + eLey : 0;
  const H = pad + tit.length * 30 + (sub.length ? sub.length * 21 + 6 : 0) + altoClave + 10 + lead.length * 21 + 18 + altoLey + h + 22 + pieL.length * 17 + pad;
  const cv = document.createElement("canvas"); cv.width = W * E; cv.height = H * E;
  const ctx = cv.getContext("2d"); ctx.scale(E, E); ctx.textBaseline = "top";
  ctx.fillStyle = tono("#fff", "fondo"); ctx.fillRect(0, 0, W, H);
  let yy = pad;
  ctx.fillStyle = css("--azul"); ctx.font = fT; tit.forEach(l => { ctx.fillText(l, pad, yy); yy += 30; });
  if (sub.length) { yy += 6; ctx.fillStyle = css("--tinta-bajada"); ctx.font = fS; sub.forEach(l => { ctx.fillText(l, pad, yy); yy += 21; }); }
  if (clave) { yy += eLey; dibujarLey(ctx, clave, pad, yy); yy += clave.alto; }
  yy += 10;
  const texto = () => { ctx.fillStyle = css("--tinta-bajada"); ctx.font = fL; lead.forEach(l => { ctx.fillText(l, pad, yy); yy += 21; }); };
  const grafico = () => {
    leyes.forEach(l => { dibujarLey(ctx, l, pad, yy); yy += l.alto + eLey; });
    ctx.drawImage(img, pad + (W - pad * 2 - w) / 2, yy, w, h); yy += h;
  };
  if (NOTA_A_LA_VISTA.has(f.id)) { texto(); yy += 18; grafico(); } else { grafico(); yy += 18; texto(); }
  yy += 12;
  ctx.strokeStyle = css("--azul"); ctx.setLineDash([1, 3]); ctx.beginPath(); ctx.moveTo(pad, yy); ctx.lineTo(W - pad, yy); ctx.stroke(); yy += 10;
  ctx.fillStyle = css("--muted"); ctx.font = fP; pieL.forEach(l => { ctx.fillText(l, pad, yy); yy += 17; });
  urls.forEach(u => URL.revokeObjectURL(u));
  cv.toBlob(b => {
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `datina-${f.id.slice(2)}.png`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }, "image/png");
}
// "De dónde sale": abre el Explorador de relaciones en la ficha (qué archivo la alimenta y qué organismo lo publica). No va en las
// herramientas ni en las fichas que el explorador deja afuera (las de suicidios y la de muertes violentas), que le pasa el constructor desde scripts/relaciones.py
const SIN_RELACIONES = new Set(/*SIN_RELACIONES*/[]);
// "En el catálogo" (11 de octubre de 2026, pedido del autor): lleva a la tabla del pie en catalogo.html, abierta con su vista previa. Solo
// en las fichas cuya tabla está en el catálogo, que le pasa el constructor desde scripts/catalogo.py (las de suicidio no están)
const EN_CATALOGO = new Set(/*EN_CATALOGO*/[]);
// el nombre de la sección arriba de la pregunta, solo en una página con fichas de más de una sección. Desde la Fase 2 (paso 5, respuesta
// del autor del 23 de octubre de 2026) ninguna lo es: el nombre ya está arriba de la página y la pregunta queda primera
const VARIAS_SECCIONES = new Set([...document.querySelectorAll("article.ficha")].map(f => f.closest(".tema"))).size > 1;
// "Cómo se calcula" (paso 5, respuesta del autor): al final de la línea de la fuente, lleva a "Para entender los datos" de la página. No
// va donde la página no lo tiene (Sector externo)
const PARA_ENTENDER = !!document.getElementById("para-entender");
document.querySelectorAll("article.ficha").forEach(f => {
  const tituloFicha = f.querySelector("h2, h3");
  // el nombre de la sección: en las que tienen la pregunta como título (h1) va en p.tema-nombre
  const t = f.closest(".tema"), tema = VARIAS_SECCIONES && (t?.querySelector(":scope > .tema-nombre") || t?.querySelector("h1, h2"))?.textContent;
  if (tema) tituloFicha.insertAdjacentHTML("beforebegin", `<span class="etiqueta">${tema}</span>`);
  const c = CLAVE[f.id];
  // con el título como pregunta (etapa 35), la cifra va después de la descripción, que sigue al título
  if (c) (f.querySelector(".ficha-sub") || tituloFicha).insertAdjacentHTML("afterend", `<p class="clave"><span class="num">${c[0]}</span><span class="txt">${c[2] || c[1]}</span></p>`);
  // una ficha con vistas (R7) tiene una tabla por pestaña: la de la pestaña a la vista es la que se ve y se descarga
  const pie = f.querySelector(".pie"), csv = pie.querySelector(":scope > a"), otrosCsv = [...pie.querySelectorAll(":scope > a[data-panel]")].filter(a => a !== csv);
  const acc = document.createElement("div"); acc.className = "acciones";
  const nombre = (csv.getAttribute("href").match(/datos\/(\w+)\.csv/) || [])[1], filas = nombre && T[nombre], propia = TABLA_PROPIA[f.id];
  const conTabla = propia || nombre && DIFERIDAS[nombre] || Array.isArray(filas) && filas.length > 0 && typeof filas[0] === "object" ||
    [...f.querySelectorAll(".panel-pestana[data-vieja]")].some(x => TABLA_PROPIA[x.dataset.vieja]);
  // D6 (plan de mejora, 28 de octubre de 2026): "De dónde sale" deja de ser un botón y va con "Cómo se calcula" al final de la fuente,
  // porque dice de dónde vienen los datos. Al pie quedan "Ver tabla" y el menú "Compartir y descargar" con lo demás (hasta entonces,
  // hasta seis botones en dos o tres filas en el celular)
  const desc = `aria-describedby="${tituloFicha.id || (tituloFicha.id = f.id + "-tit")}"`;
  const enlaces = [PARA_ENTENDER ? `<a class="enlace como-calcula" href="#para-entender" ${desc}>${tr("Cómo se calcula")}</a>` : "",
    !f.classList.contains("explorador") && !SIN_RELACIONES.has(f.id) ? `<a class="enlace origen" href="${enlaceIdioma(`relaciones?n=${f.id}`)}" ${desc}>${PARA_ENTENDER ? tr("de dónde sale") : tr("De dónde sale")}</a>` : ""]
    .filter(Boolean);
  if (enlaces.length) pie.querySelector(":scope > span")?.insertAdjacentHTML("beforeend", ` <span class="pie-enlaces">${enlaces.join(tr(" y "))}</span>`);
  acc.innerHTML = (conTabla ? `<button type="button" class="boton chico accion ver-tabla" aria-expanded="false"><span class="lbl">${tr("Ver tabla")}</span></button>` : "") +
    `<details class="compartir"><summary class="boton chico accion"><span class="lbl">${tr("Compartir y descargar")}</span><span class="desp-signo" aria-hidden="true"></span></summary>` +
    `<div class="compartir-panel"><button type="button" class="boton chico accion copiar"><span class="lbl">${tr("Copiar enlace")}</span></button>` +
    `<button type="button" class="boton chico accion citar"><span class="lbl">${tr("Copiar cita")}</span></button>` +
    (f.querySelector(".grafico[data-g]") ? `<button type="button" class="boton chico accion imagen" hidden><span class="lbl">${tr("Descargar imagen")}</span></button>` : "") +
    `<a class="boton chico accion x" href="https://x.com/intent/post" target="_blank" rel="noopener noreferrer"><span class="lbl">${tr("Compartir en X")}</span><span class="solo-lector">${tr(" (se abre en otra pestaña)")}</span></a>` +
    (f.querySelector(".grafico[data-g]") && !NOTA_A_LA_VISTA.has(f.id) ? `<button type="button" class="boton chico accion insertar"><span class="lbl">${tr("Copiar código para insertar")}</span></button>` : "") +
    `</div></details>`;
  const panel = acc.querySelector(".compartir-panel");
  // las de una ficha con vistas conservan su nombre si tienen uno propio ("Reservas por mes (CSV)")
  [csv, ...otrosCsv].forEach(a => {
    const lbl = a.dataset.panel && a.textContent !== tr("Descargar tabla (CSV)") ? a.textContent : tr("Descargar CSV");
    a.className = "boton chico accion"; a.innerHTML = `<span class="lbl">${lbl}</span>`; panel.appendChild(a);
  });
  if (EN_CATALOGO.has(nombre)) panel.insertAdjacentHTML("beforeend", `<a class="boton chico accion" href="${RAIZ}catalogo#cat-${nombre}" ${desc}><span class="lbl">${tr("Ver en el catálogo")}</span></a>`);
  pie.appendChild(acc);
  const tablaActiva = () => (([csv, ...otrosCsv].find(a => !a.hidden) || csv).getAttribute("href").match(/datos\/(\w+)\.csv/) || [])[1] || nombre;
  acc.querySelector(".ver-tabla")?.addEventListener("click", async ev => {
    const b = ev.currentTarget, abierta = b.getAttribute("aria-expanded") === "true";
    if (b.dataset.cargando) return;
    let caja = f.querySelector(".tabla-datos");
    if (!caja) {
      b.dataset.cargando = "1";
      let t;
      // en una ficha con vistas, la tabla propia de la pestaña a la vista
      const k = vistaDe(f), pr = TABLA_PROPIA[k];
      try { t = await (pr ? pr() : cargarTabla(tablaActiva())); } catch {
        // sin datos (la red falló): un aviso que se anuncia, y el botón sigue para probar de nuevo
        f.querySelector(".tabla-error")?.remove();
        pie.insertAdjacentHTML("beforebegin", `<p class="nota tabla-error" role="status">${tr("No se pudo cargar la tabla. Probá de nuevo.")}</p>`);
        return;
      } finally { delete b.dataset.cargando; }
      f.querySelector(".tabla-error")?.remove();
      caja = document.createElement("div"); caja.className = "tabla-datos";
      caja.innerHTML = pr ? tablaPropia(t, k) : tablaDatos(TABLA_VISTA[k] ? TABLA_VISTA[k](t) : t, k); pie.before(caja);
    }
    caja.hidden = abierta; b.setAttribute("aria-expanded", String(!abierta));
    b.querySelector(".lbl").textContent = abierta ? tr("Ver tabla") : tr("Ocultar tabla");
  });
  acc.querySelector(".imagen")?.addEventListener("click", ev => {
    const l = ev.currentTarget.querySelector(".lbl");
    imagenFicha(f).catch(() => { l.textContent = tr("No se pudo"); clearTimeout(l._t); l._t = setTimeout(() => { l.textContent = tr("Descargar imagen"); }, 1800); });
  });
  // con la provincia elegida, la vista de la ficha si no es la de llegada y, en una ficha con vistas, la pestaña a la vista (F1)
  const enlace = () => {
    const vista = vistaDeFicha(f), q = [prov ? "prov=" + prov : "", vista ? "vista=" + vista : ""].filter(Boolean).join("&");
    return location.origin + location.pathname + (q ? "?" + q : "") + "#" + (f.querySelector(".panel-pestana[data-vieja]:not([hidden])")?.dataset.vieja || f.id);
  };
  const copiar = async (texto, sel, listo, normal) => {
    const lbl = acc.querySelector(`${sel} .lbl`);
    const cambiar = t => { lbl.classList.add("cambia"); setTimeout(() => { lbl.textContent = t; lbl.classList.remove("cambia"); }, 120); };
    let ok = false;
    try { await navigator.clipboard.writeText(texto); ok = true; }
    catch (_) {
      // alternativa para navegadores que bloquean el portapapeles
      const ta = document.createElement("textarea"); ta.value = texto; ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand("copy"); } catch (_) {}
      ta.remove();
    }
    cambiar(ok ? listo : tr("No se pudo copiar")); avisar(ok ? listo : tr("No se pudo copiar"));
    clearTimeout(lbl._t); lbl._t = setTimeout(() => cambiar(normal), 1800);
  };
  acc.querySelector(".copiar").addEventListener("click", () => copiar(enlace(), ".copiar", tr("Enlace copiado"), tr("Copiar enlace")));
  // F2 (plan de mejora, 31 de octubre de 2026): la cita de la ficha, con el año y el día de la consulta, la pregunta, la fuente del pie (sin
  // "Se actualiza…" ni los enlaces) y la dirección con la vista elegida. Como la propone "Usar los datos"
  acc.querySelector(".citar").addEventListener("click", () => copiar(citaFicha(f, enlace()), ".citar", tr("Cita copiada"), tr("Copiar cita")));
  // F15: el código para mostrar la ficha en otro sitio, con la misma dirección que "Copiar enlace" y la marca para verla sola
  acc.querySelector(".insertar")?.addEventListener("click", () => {
    const e = enlace(), i = e.indexOf("#"), u = e.slice(0, i) + (e.slice(0, i).includes("?") ? "&" : "?") + "insertar" + e.slice(i);
    copiar(`<iframe src="${u}" title="${tituloFicha.textContent.replace(/"/g, "&quot;")} (Datina)" width="100%" height="900" style="border:0" loading="lazy"></iframe>`,
      ".insertar", tr("Código copiado"), tr("Copiar código para insertar"));
  });
  // "Compartir en X" (pedido del autor del 2 de diciembre de 2026): el formulario de X con la pregunta, la cifra destacada que se ve y la
  // dirección de "Copiar enlace". Es un enlace, sin código de X. Un enlace no puede adjuntar la imagen: X muestra la imagen al compartir de
  // la página. Las fichas sin cifra (las de suicidio, entre otras) van solo con la pregunta
  const aX = acc.querySelector(".accion.x");
  const alX = () => {
    const c = f.querySelector(".clave"), cifra = c?.getClientRects().length ? [...c.children].map(e => e.textContent.trim()).filter(Boolean).join(" ") : "";
    let t = tituloFicha.textContent.trim() + (cifra ? "\n" + cifra : "");
    // X cuenta 23 caracteres por el enlace: con 240 de texto queda lugar de sobra en los 280
    if (t.length > 240) t = t.slice(0, 239).replace(/\s+\S*$/, "") + "…";
    aX.href = "https://x.com/intent/post?" + new URLSearchParams({text: t, url: enlace()});
  };
  aX.addEventListener("click", alX); aX.addEventListener("focus", alX); aX.addEventListener("pointerenter", alX);
  // al abrir el menú, "Descargar imagen" se vuelve a mirar (un gráfico que se dibuja después de llegar su tabla, como el mapa de
  // departamentos, no lo mostraba) y el enlace a X queda al día con lo elegido
  acc.querySelector(".compartir").addEventListener("toggle", ev => {
    if (!ev.currentTarget.open) return;
    const bi = acc.querySelector(".accion.imagen"); if (bi) bi.hidden = !fuenteImagen(f);
    alX();
  });
});

/* Fichas horizontales: la cabeza (etiqueta, pregunta, descripción y cifra) y debajo el texto (la lectura y las notas a la vista) en
   una columna, y el gráfico con sus controles en otra. El pie y la tabla van debajo, a todo el ancho. En pantallas angostas los tres
   grupos se apilan (display: contents) en el orden de prioridad que pidió el autor en la etapa 37: la pregunta, el dato y después la
   interpretación. Las fichas de suicidio conservan el texto antes del gráfico, que lo pone en contexto. Las fichas con clase "ancha"
   en la plantilla, y las herramientas, quedan apiladas en el orden de la plantilla. */
document.querySelectorAll(".tema:not(.herramienta) > article.ficha:not(.ancha)").forEach(f => {
  const [cab, graf, texto] = ["ficha-cab", "ficha-grafico", "ficha-texto"].map(c => Object.assign(document.createElement("div"), {className: c}));
  [...f.children].forEach(el => {
    if (el.matches(".pie, .tabla-datos")) return;
    (el.matches(".etiqueta, h2, h3, .ficha-sub, .clave") ? cab : el.matches(".lead, .nota:not(.ocde-nota), .ir-consultas") ? texto : graf).appendChild(el);
  });
  f.prepend(cab, ...(NOTA_A_LA_VISTA.has(f.id) ? [texto, graf] : [graf, texto]));
  f.classList.add("horizontal");
});

/* "Para entender los datos" (etapa 31, 6 de octubre de 2026): va al final de la página. Desde 761 px es un índice y una lectura: siempre
   hay un tema a la vista (el primero al llegar), tocar otro cambia el texto en su lugar con un fundido de 150 ms, sin mover la página, y
   las flechas de arriba y abajo recorren los temas. En el celular es la lista de botones de despliegue de octubre de 2026, cada uno con
   su texto justo debajo, de a uno. Abrir: el texto crece hasta su alto (250 ms) y entra con un fundido y 8 px hacia arriba. Si había otro
   abierto, se cierra al mismo tiempo. Cerrar: se achica en 200 ms. Con movimiento reducido el alto cambia de una vez y queda el fundido. */
const INDICE_EXP = matchMedia("(min-width: 761px)");
document.querySelectorAll(".explicador").forEach(ex => {
  const botones = [...ex.querySelectorAll(".despliegue")];
  const OUT = "cubic-bezier(.23,1,.32,1)", curso = new Map();
  const region = b => document.getElementById(b.getAttribute("aria-controls"));
  const parar = r => { (curso.get(r) || []).forEach(a => a.cancel()); curso.set(r, []); r.style.overflow = ""; };
  const animar = (r, el, cuadros, op) => { const a = el.animate(cuadros, {easing: OUT, ...op}); curso.get(r).push(a); return a; };
  const alternar = (btn, abrir) => {
    const r = region(btn), cont = r.firstElementChild;
    const h0 = r.classList.contains("abierto") ? r.getBoundingClientRect().height : 0;
    parar(r);
    btn.setAttribute("aria-expanded", String(abrir));
    if (abrir) {
      r.classList.add("abierto");
      const h1 = r.getBoundingClientRect().height;
      animar(r, cont, REDUCIR ? [{opacity: 0}, {opacity: 1}] : [{opacity: 0, transform: "translateY(8px)"}, {opacity: 1, transform: "none"}],
        {duration: 250, delay: h0 ? 0 : 50, fill: "backwards"});
      if (!REDUCIR && h0 !== h1) { r.style.overflow = "hidden"; animar(r, r, [{height: h0 + "px"}, {height: h1 + "px"}], {duration: 250}).finished.then(() => { r.style.overflow = ""; }, () => {}); }
      return;
    }
    animar(r, cont, [{opacity: 1}, {opacity: 0}], {duration: 150, fill: "forwards"});
    if (REDUCIR) { r.classList.remove("abierto"); parar(r); return; }
    r.style.overflow = "hidden";
    animar(r, r, [{height: h0 + "px"}, {height: "0px"}], {duration: 200, fill: "forwards"}).finished.then(() => {
      if (btn.getAttribute("aria-expanded") === "false") { r.classList.remove("abierto"); parar(r); }
    }, () => {});
  };
  // índice y lectura: muestra un tema y oculta los demás, sin animar el alto
  const mostrar = (btn, fundido) => {
    botones.forEach(b => { const r = region(b); parar(r); if (b !== btn) { b.setAttribute("aria-expanded", "false"); r.classList.remove("abierto"); } });
    btn.setAttribute("aria-expanded", "true");
    const r = region(btn);
    r.classList.add("abierto");
    if (fundido) animar(r, r.firstElementChild, [{opacity: 0}, {opacity: 1}], {duration: 150});
  };
  let turno = 0;
  botones.forEach(btn => btn.addEventListener("click", async () => {
    const mio = ++turno;
    if (INDICE_EXP.matches) { if (btn.getAttribute("aria-expanded") !== "true") mostrar(btn, true); return; }
    if (btn.getAttribute("aria-expanded") === "true") return alternar(btn, false);
    const otro = botones.find(b => b !== btn && b.getAttribute("aria-expanded") === "true");
    if (otro && otro.compareDocumentPosition(btn) & Node.DOCUMENT_POSITION_FOLLOWING) {
      // el abierto está más arriba: si se cerrara despacio, el botón tocado se correría hacia arriba todo ese alto. Su texto se va
      // en 100 ms con el alto quieto, y después se saca de una vez con la página corrida lo mismo, así el botón tocado no se mueve.
      const r = region(otro);
      otro.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-expanded", "true");
      parar(r);
      if (!REDUCIR) await animar(r, r.firstElementChild, [{opacity: 1}, {opacity: 0}], {duration: 100, fill: "forwards"}).finished.catch(() => {});
      if (otro.getAttribute("aria-expanded") === "false") {
        const y0 = btn.getBoundingClientRect().top;
        r.classList.remove("abierto"); parar(r);
        scrollBy(0, btn.getBoundingClientRect().top - y0);
      }
      if (mio === turno) alternar(btn, true);
      return;
    }
    if (otro) alternar(otro, false);
    alternar(btn, true);
  }));
  ex.addEventListener("keydown", ev => {
    const b = ev.target.closest(".despliegue");
    if (!b || !INDICE_EXP.matches || (ev.key !== "ArrowDown" && ev.key !== "ArrowUp")) return;
    const j = botones.indexOf(b) + (ev.key === "ArrowDown" ? 1 : -1);
    if (j < 0 || j >= botones.length) return;
    ev.preventDefault(); botones[j].focus(); mostrar(botones[j], true);
  });
  // en pantallas anchas siempre hay un tema a la vista
  const asegurar = () => { if (INDICE_EXP.matches && botones.length && !botones.some(b => b.getAttribute("aria-expanded") === "true")) mostrar(botones[0], false); };
  asegurar();
  INDICE_EXP.addEventListener("change", asegurar);
});

/* "Ver más": los textos de las fichas que pasan de siete líneas se muestran en seis, con un botón para leer el resto.
   Lo que queda a la vista sigue diciendo qué mide la cifra, su unidad y su año (la cifra destacada y el comienzo del texto).
   Se revisa cada vez que el texto cambia (provincia, vistas OCDE) y cuando cambia el ancho. */
const LINEAS_VER = 6;
function revisarLargo(lead) {
  if (lead.classList.contains("abierto")) return;
  const linea = parseFloat(getComputedStyle(lead).lineHeight) || 26;
  lead.style.setProperty("--alto-plegado", `${LINEAS_VER * linea}px`);
  lead.classList.remove("plegado");
  const sobra = lead.scrollHeight > (LINEAS_VER + 1.2) * linea;
  lead.classList.toggle("plegado", sobra);
  let b = lead.nextElementSibling?.classList.contains("ver-mas") ? lead.nextElementSibling : null;
  if (sobra && !b) {
    b = document.createElement("button"); b.type = "button"; b.className = "enlace ver-mas"; b.textContent = tr("Ver más");
    b.setAttribute("aria-expanded", "false");
    lead.after(b);
    b.addEventListener("click", () => alternarLargo(lead, b));
  }
  if (b) b.hidden = !sobra;
}
function alternarLargo(lead, b) {
  const abrir = !lead.classList.contains("abierto"), desde = lead.getBoundingClientRect().height;
  lead.classList.toggle("abierto", abrir); lead.classList.toggle("plegado", !abrir);
  b.textContent = abrir ? tr("Ver menos") : tr("Ver más"); b.setAttribute("aria-expanded", String(abrir));
  if (REDUCIR) return;
  // la altura es lo único que se anima, solo acá: 250 ms
  const hasta = lead.getBoundingClientRect().height;
  lead.animate([{height: desde + "px"}, {height: hasta + "px"}], {duration: 250, easing: "cubic-bezier(.23,1,.32,1)"});
  if (abrir) lead.animate([{opacity: .6}, {opacity: 1}], {duration: 250, easing: "ease-out"});
}
const LEADS = [...document.querySelectorAll(".tema:not(.herramienta) article.ficha .lead")];
const vigiaLargo = new MutationObserver(ms => new Set(ms.map(m => m.target.nodeType === 1 ? m.target.closest(".lead") : m.target.parentElement?.closest(".lead"))).forEach(l => l && revisarLargo(l)));
LEADS.forEach(l => { revisarLargo(l); vigiaLargo.observe(l, {childList: true, characterData: true, subtree: true}); });
let anchoLargo = innerWidth;
addEventListener("resize", () => { if (innerWidth === anchoLargo) return; anchoLargo = innerWidth; LEADS.forEach(revisarLargo); });
// y cuando llega la letra del sitio: con la de reemplazo, más ancha, un texto de siete líneas parecía de ocho y quedaba plegado
if (document.fonts) document.fonts.ready.then(() => LEADS.forEach(revisarLargo));

/* Capítulos como pestañas (28 de octubre de 2026, pedido del autor: "como población, que toco migraciones y tiene su sección ahí dentro,
   pero no es una página nueva"). En las páginas con índice de capítulos se ve un capítulo por vez, el marcado en la fila, sin cambiar de
   página. Su título lo dice la fila: queda solo para los lectores de pantalla, en su lugar. La dirección de una ficha (#f-…) o de un
   capítulo (#g-…) abre el suyo, también con un enlace dentro de la página (las tarjetas de "En cifras", la lupa). Sin este código se ven
   todos, como antes */
(() => {
  const nav = document.querySelector(".tema > nav.capitulos"); if (!nav) return;
  const caps = [...nav.querySelectorAll('a[href^="#g-"]')].map(a => {
    const h = document.getElementById(a.getAttribute("href").slice(1)), els = h ? [h] : [];
    for (let e = h?.nextElementSibling; e && !e.matches('.bloque-grupo[id^="g-"], .explicador, .pasos'); e = e.nextElementSibling) els.push(e);
    return {a, h, els};
  }).filter(c => c.h);
  if (caps.length < 2) return;
  caps.forEach(c => c.h.classList.add("solo-lector"));
  let activo = null;
  const mostrar = c => {
    if (c === activo) return;
    activo = c;
    caps.forEach(x => { x.a.setAttribute("aria-current", String(x === c)); x.els.forEach(e => e.classList.toggle("cap-fuera", x !== c)); });
    // lo que se dibujó o se midió mientras el capítulo no se veía (al cambiar el ancho o la provincia) se hace de nuevo
    c.els.forEach(e => {
      if (e.matches("article.ficha.visto")) e.querySelectorAll(".grafico[data-g]").forEach(gr => { if (gr.offsetParent && DIB[gr.dataset.g]) DIB[gr.dataset.g](false); });
      e.querySelectorAll(".lead").forEach(l => { if (l.offsetParent) revisarLargo(l); });
    });
    // en el celular la fila se desliza de costado: la pestaña elegida queda a la vista
    const n = nav.getBoundingClientRect(), r = c.a.getBoundingClientRect();
    if (r.left < n.left || r.right > n.right) nav.scrollLeft += r.left - n.left - (n.width - r.width) / 2;
  };
  const capDe = id => { const el = id && document.getElementById(id); return el ? caps.find(c => c.els.some(e => e.contains(el))) : null; };
  const ancla = () => decodeURIComponent(location.hash.slice(1).split("?")[0]);
  nav.addEventListener("click", ev => {
    const a = ev.target.closest('a[href^="#g-"]'), c = a && caps.find(x => x.a === a); if (!c) return;
    ev.preventDefault();
    mostrar(c);
    history.replaceState(history.state, "", location.pathname + location.search + a.getAttribute("href"));
  });
  addEventListener("hashchange", () => {
    const id = ancla(), c = capDe(id);
    if (!c || c === activo) return;
    mostrar(c);
    document.getElementById(id).scrollIntoView();
  });
  const inicial = capDe(ancla());
  mostrar(inicial || caps[0]);
  // el navegador buscó el ancla con todos los capítulos a la vista: al terminar de cargar se vuelve a buscar
  if (ancla() && document.getElementById(ancla())) addEventListener("load", () => document.getElementById(ancla())?.scrollIntoView(), {once: true});
})();

parte("diagnostico");  // el Diagnóstico educativo: scripts/partes/diagnostico.js

/* ---------- las 24: perfil de la provincia elegida ---------- */
// Solo indicadores con dato por provincia. Las tasas de suicidio quedan fuera: no se presentan como ranking.
const INDP = [
  {id:"f-mortalidad", g:"salud", lab:"Mortalidad infantil", veces:true, det:`muertes de menores de un año cada 1.000 nacidos vivos, promedio ${mo.tri_act}`,
    d:T.mortalidad_infantil_provincias, k:"tmi_actual", pais:mo.pais_act, f:n1, ocde:OC.mortalidad_infantil.ocde},
  {id:"f-adolescentes", g:"poblacion", lab:"Maternidad adolescente", veces:true, det:`% de los nacimientos de ${nac.anio_ult} con madres menores de 20 años`,
    d:T.madres_adolescentes_provincias, k:ADO_ULT, pais:nac.pct_ult, f:pct},
  {id:"f-poblacion-proy", g:"poblacion", lab:"Crecimiento de la población", det:`variación de la población proyectada entre ${PPY.anio} y ${PPY.anio_fin}`,
    d:T.poblacion_proyectada_provincias.filter(r => r.codigo_indec !== "00"), k:"var_pct", pais:PPY.var_pct, f:conSigno},
  {id:"f-escolarizacion", g:"educacion", lab:"Escolarización secundaria", det:`% de los adolescentes en edad de ir a la secundaria que van a ese nivel (tasa neta), ${es.fin}`,
    d:T.escolarizacion_secundaria_provincias, k:"tasa_final", pais:es.pais_fin, f:pct},
  {id:"f-aprender", g:"educacion", lab:"Aprender, matemática", det:`% de los estudiantes de 6° grado con nivel satisfactorio o avanzado, ${ap.anio}`,
    d:T.aprender_provincias, k:"mat_logra", pais:ap.mat, f:pct, dist:"aprender_provincias.mat_logra"},
  {id:"f-aprender", g:"educacion", lab:"Aprender, lengua", det:`% de los estudiantes de 6° grado con nivel satisfactorio o avanzado, ${ap.anio}`,
    d:T.aprender_provincias, k:"len_logra", pais:ap.len, f:pct, dist:"aprender_provincias.len_logra"},
  {id:"f-empleo", g:"trabajo", lab:"Empleo privado registrado", veces:true, det:`asalariados cada 100 habitantes, ${em.mes}`,
    d:T.empleo_provincias, k:"cada_100", pais:em.cada_100_pais, f:n1, dist:"empleo_provincias.cada_100"},
  {id:"f-empleo", g:"trabajo", lab:"Variación del empleo privado registrado", det:`% en los doce meses hasta ${em.mes}`,
    d:T.empleo_provincias, k:"var_12m", pais:em.var_nac, f:sg},
  {id:"f-protegida", g:"turismo", lab:"Territorio protegido", veces:true, det:`% de la superficie dentro de áreas protegidas, ${nt.anio}`,
    d:T.areas_protegidas_provincias, k:"pct_territorio", pais:nt.pct, f:pct, ocde:OC.protegida.ocde},
  {id:"f-esperanza", g:"salud", lab:"Esperanza de vida", det:`años al nacer, ambos sexos, ${nv.ev_anio}`,
    d:T.esperanza_vida_provincias, k:"total", pais:nv.ev_pais, f:n1, ocde:OC.esperanza_vida.ocde},
  {id:"f-causas-muerte", g:"salud", lab:"Mortalidad ajustada por edad", veces:true, det:`muertes por año cada 100.000 habitantes, descontado el efecto de la edad de la población, promedio ${CM.desde} a ${CM.hasta}`,
    d:T.causas_muerte_provincias.filter(r => r.codigo_indec !== "00"), k:"tasa_total", pais:CM.pais, f:n0},
  {id:"f-cobertura", g:"salud", lab:"Sin cobertura de salud", veces:true, det:"% de las personas sin obra social, prepaga ni plan estatal, Censo 2022",
    d:T.censo2022_provincias, k:"sin_cobertura", pais:nv.censo.sin_cobertura, f:pct},
  {id:"f-vacunas", g:"salud", lab:"Vacuna triple viral", det:`% de los chicos de un año vacunados con la primera dosis, ${VC.anio}`,
    d:T.vacunas_provincias, k:"dosis1", pais:null, f:pct},
  {id:"f-censo", g:"vivienda", lab:"Cloacas", veces:"debajo", det:"% de los hogares con desagüe a red cloacal, Censo 2022",
    d:T.censo2022_provincias, k:"cloaca", pais:nv.censo.cloaca, f:pct},
  {id:"f-censo", g:"vivienda", lab:"Internet en el hogar", det:"% de los hogares con internet en la vivienda, Censo 2022",
    d:T.censo2022_provincias, k:"internet", pais:nv.censo.internet, f:pct},
  {id:"f-exportaciones", g:"economia", lab:"Exportaciones", veces:true, det:`dólares por habitante de lo que se produjo en la provincia y se exportó, ${nv.ex_anio}`,
    d:T.exportaciones_provincias, k:"usd_por_habitante", pais:nv.ex_pc_pais, f:n0},
  // el país: las cuentas de las provincias y CABA sumadas (26 de octubre de 2026). Hasta entonces mostraba la mediana como si fuera el país
  {id:"f-fiscal", g:"gobierno", lab:"Recursos propios", det:`% de los ingresos totales de la provincia, ${R.fiscal.anio}. El país suma las cuentas de ` +
    `todas las provincias y CABA${R.fiscal.pais_sin.length ? `, sin ${lista(R.fiscal.pais_sin)}` : ""}`,
    d:T.fiscal_provincias, k:"autonomia", pais:R.fiscal.pais, f:pct, otroAnio: R.fiscal.atrasadas},
  {id:"f-eti", g:"turismo", lab:"Turistas extranjeros", det:`turistas que visitaron la provincia cada 1.000 habitantes, entre los que salieron del país por Ezeiza o Aeroparque, ${tu.eti_anio}`,
    d:T.turistas_extranjeros_provincias, k:"cada_1000", pais:null, f:n1},
  {id:"f-gas-hogares", g:"energia", lab:"Hogares que cocinan con gas de red", veces:"debajo", det:"% de los hogares, Censo 2022",
    d:T.vivienda_provincias, k:"pct_gas_red", pais:VV.pct_gas_red, f:pct},
  {id:"f-gas-consumo", g:"energia", lab:"Consumo de gas por usuario", veces:true, det:`m³ de gas natural por usuario residencial en el año, ${e.gas_anio}`,
    d:T.gas_usuario_provincias, k:"m3_usuario", pais:e.gas_pais, f:n0},
  {id:"f-vivienda", g:"vivienda", lab:"Hogares que alquilan", veces:true, det:"% de los hogares, Censo 2022",
    d:T.vivienda_provincias, k:"pct_alquila", pais:VV.pct_alquila, f:pct},
  {id:"f-obra-publica", g:"gobierno", lab:"Obra pública de la Nación", veces:true, det:`pesos por habitante en obras con provincia asignada, ${CN.op_ult}`,
    d:T.obra_publica_provincias, k:"total_hab", pais:CN.op_hab_pais, f:n0},
  // CAMMESA no separa la Ciudad de la provincia de Buenos Aires ni informa Tierra del Fuego: esas tres muestran el valor del país
  {id:"f-electricidad-provincias", g:"energia", lab:"Consumo eléctrico de los hogares", det:`kilovatios hora (kWh) por habitante en el año, ${e.el_ult}`, veces:true,
    d:T.electricidad_provincias.filter(r => r.codigo_indec !== "02-06"), k:"kwh_hab", pais:e.el_pais, f:n0},
  {id:"f-salarios", g:"trabajo", lab:"Salario privado registrado", veces:true, det:`pesos brutos por mes, promedio de los asalariados registrados del sector privado, ${SA.mes}`,
    d:T.salarios_provincias.filter(r => r.codigo_indec !== "00"), k:"salario", pais:SA.pais, f:n0},
  {id:"f-salario-docente", g:"educacion", lab:"Salario de un maestro de grado", veces:true, det:`pesos brutos por mes, con 10 años de antigüedad y jornada simple, ${DC.trim}`,
    d:T.salario_docente.filter(r => r.codigo_indec !== "00"), k:"bruto", pais:DC.pais, f:n0},
  {id:"f-inversion-educativa", g:"educacion", lab:"Inversión en educación por alumno", veces:true, det:`pesos por alumno de las escuelas de gestión estatal, ${IE.anio}`,
    d:T.inversion_educativa.filter(r => r.codigo_indec !== "00"), k:"gasto_por_alumno", pais:IE.pais, f:n0},
  {id:"f-homicidios", g:"seguridad", lab:"Homicidios dolosos", veces:true, det:`víctimas por año cada 100.000 habitantes, promedio ${SG.hom3_desde} a ${SG.anio}`,
    d:T.homicidios_provincias.filter(r => r.codigo_indec !== "00"), k:"tasa_3", pais:SG.hom3_pais, f:n1},
  {id:"f-robos", g:"seguridad", lab:"Robos registrados", veces:true, det:`hechos registrados cada 100.000 habitantes, ${SG.anio}`,
    d:T.robos_provincias.filter(r => r.codigo_indec !== "00"), k:"robos", pais:SG.robos, f:n0, dist:"robos_provincias.robos"},
  {id:"f-empleo-publico", g:"gobierno", lab:"Cargos en la administración provincial", veces:true, det:`cargos cada 1.000 habitantes, sin municipios ni empresas provinciales, ${GBC.anio}`,
    d:T.empleo_publico_provincias, k:"cada_1000", pais:GBC.cada_1000, f:n1},
  {id:"f-impuestos-provinciales", g:"gobierno", lab:"Impuestos provinciales", veces:true, det:`pesos recaudados por habitante, ${GBP.anio}`,
    d:T.impuestos_provinciales.filter(r => r.por_habitante != null), k:"por_habitante", pais:GBP.pais, f:n0},
  {id:"f-nacidos-otro-pais", g:"poblacion", lab:"Nacidos en otro país", veces:true, det:"% de la población en viviendas particulares, Censo 2022",
    d:T.nacidos_otro_pais_provincias.filter(r => r.codigo_indec !== "00"), k:"pct_otro_pais", pais:MGC.pct, f:n1},
  {id:"f-migracion-interna", g:"poblacion", lab:"Nacidos en otra provincia", veces:true, det:"% de la población en viviendas particulares, Censo 2022",
    d:T.nacidos_otro_pais_provincias.filter(r => r.codigo_indec !== "00"), k:"pct_otra_provincia", pais:MGC.otra_pct, f:n1},
  {id:"f-supermercados", g:"economia", lab:"Ventas en supermercados", det:`variación descontada la inflación, en los doce meses hasta ${ESU.mes}`,
    d:T.supermercados_provincias, k:"var_12m", pais:ESU.prov.pais, f:conSigno},
  {id:"f-combustibles", g:"economia", lab:"Precio de la nafta súper", det:`pesos por litro en el surtidor, mediana de las estaciones, ${CB.mes}`,
    d:T.combustibles_provincias, k:"nafta", pais:CB.nafta, f:n0},
  {id:"f-empleo-construccion", g:"trabajo", lab:"Empleo registrado en la construcción", veces:true, det:`asalariados privados cada 1.000 habitantes, ${CN.emp_trim}`,
    d:T.empleo_construccion_provincias, k:"construccion_cada_1000", pais:CN.emp_cada_1000, f:n1, dist:"empleo_construccion_provincias.construccion_cada_1000"},
  // seguridad social (etapa 42, pedido del autor del 12 de octubre de 2026): pensiones por discapacidad, AUH y seguro de desempleo por provincia
  // la pobreza por provincia (31 de octubre de 2026, pedido del autor): los aglomerados de la EPH de cada una juntos, un cálculo propio
  {id:"f-pobreza-aglomerados", g:"social", lab:"Pobreza", veces:true, det:`% de las personas bajo la línea de pobreza en los aglomerados urbanos de la provincia, ${PZA.semestre}`,
    d:T.pobreza_provincias, k:"pobreza", pais:PZA.pais, f:pct},
  ...(PIN ? [{id:"f-pensiones-invalidez", g:"social", lab:"Pensiones por invalidez", veces:true, det:`pensiones no contributivas por invalidez cada 1.000 habitantes, ${MESES[PIN.prov_mes - 1]} de ${PIN.prov_anio}`,
    d:T.pensiones_invalidez_provincias.filter(r => r.codigo_indec !== "00"), k:"cada_1000", pais:PIN.pais_cada_1000, f:n1}] : []),
  ...(AU ? [{id:"f-auh", g:"social", lab:"Asignación Universal por Hijo", veces:true, det:`hijos con AUH cada 100 menores de 18 años, ${MESES[AU.mes - 1]} de ${AU.anio}`,
    d:T.auh_provincias.filter(r => r.codigo_indec !== "00"), k:"cada_100_menores", pais:AU.pais_100, f:n1}] : []),
  ...(DS ? [{id:"f-desempleo", g:"social", lab:"Seguro de desempleo", veces:true, det:`beneficiarios cada 1.000 habitantes, ${MESES[DS.prov_mes - 1]} de ${DS.prov_anio}`,
    d:T.prestacion_desempleo_provincias.filter(r => r.codigo_indec !== "00"), k:"cada_1000_habitantes", pais:DS.pais_1000, f:n1}] : []),
];
// un indicador en porcentaje (la cifra y "% de la población" van aparte) va sin ",0" si es redondo, como todo porcentaje del sitio
INDP.forEach(c => { if (c.det.startsWith("%")) { const f = c.f; c.f = v => sin0(f(v)); } });
// en inglés, el nombre y la descripción de cada indicador, por "id|medida" ("f-empleo|cada_100"): uno que se usa sin inglés frena
if (IDIOMA === "en") { const m = {}; enIngles("INDP", m); INDP.forEach(c => { const e = m[c.id + "|" + c.k]; if (e) Object.assign(c, e, {en: true}); }); }
// El resto del perfil está en scripts/partes/provincia.js (plan técnico, fase 5): los temas con sus tarjetas y sus tiras (PERFIL_GRUPOS,
// CAP_P y PERFIL), Dónde se destaca, Comparar con otra provincia, Cómo cambió su puesto, los censos, las escuelas y los hospitales, el menú
// de la página y su pie. La piden provincia.html y las 24 páginas fijas, que salen de ella, y datina.js la corre acá. INDP queda arriba,
// en el núcleo: lo usan "En cifras", los minigráficos y la lupa en todas las páginas. La parte deja en PERFIL_PROV sus dos dibujos, que
// corren redibujar() (al cargar y al cambiar el ancho) y repintarProv() (al elegir otra provincia). En las demás páginas no hacen nada:
// antes armaban el perfil en un elemento fuera de la página, sin nada a la vista
const PERFIL_PROV = {tiras() {}, pintar() {}};
parte("provincia");  // el perfil de la provincia: scripts/partes/provincia.js

/* ---------- preguntas con su respuesta, para el buscador ----------
   Hasta el 10 de octubre de 2026 rotaban de a una en "Datos rápidos", debajo de la portada. El autor pidió sacarlo ("es muy malo"):
   quedan como entradas del buscador, que muestra la pregunta y lleva a la ficha que la responde */
const PREG = [
  ["¿Cuánto cambiaron los pozos de Vaca Muerta?",
   `En ${PG.dv_ini}, un pozo tenía en promedio ${n0(PG.dv_rama_ini)} metros de rama horizontal y ${n1(PG.dv_etapas_ini)} etapas de fractura. En ${PG.fr_ult}, ${n0(PG.dv_rama_ult)} metros y ${n1(PG.dv_etapas_ult)} etapas.`, "#f-fracturas"],
  ["¿Dónde se siembra más soja?",
   `En la campaña ${SJ.campania} se sembraron ${n1(SJ.millones_ha)} millones de hectáreas de soja. ${SJ.top[0]}, ${SJ.top[1]} ${yE(SJ.top[2])} reunieron el ${pct(SJ.top3_pct)}.`, "#f-soja"],
  ["¿Dónde hubo más casos de dengue?",
   `De la temporada ${DG.prov_desde} a la ${DG.temp}, ${DG.top} tuvo ${fDg(DG.top_v)} casos confirmados cada 100.000 habitantes, la tasa más alta. En el país, ${fDg(DG.pais_100000_juntas)}.`, "#f-dengue"],
  ["¿Dónde se vacuna menos a los chicos?",
   `En ${VC.anio}, ${VC.low} vacunó con la primera dosis de la triple viral al ${pct(VC.low_v)} de los chicos de un año, la cobertura más baja. ${VC.bajo95_1} de las 24 jurisdicciones quedaron debajo del 95%.`, "#f-vacunas"],
  ["¿Cuánto petróleo produce la Argentina?",
   `${n0(PG.kbd)} mil barriles por día en ${PG.mes}. El ${pct(PG.pct_shale)} salió de pozos de shale. Según la EIA, en ${PG.mundo.crudo_kbd.anio} la Argentina fue el productor número ${PG.mundo.crudo_kbd.puesto} del mundo.`, "#f-petroleo"],
  ["¿Cuánto petróleo sale del área de concesión que más produce?",
   `En ${PG.areas_anio}, ${tituloArea(PG.areas_pet_top.nombre)}, en ${PG.areas_pet_top.territorio}, produjo ${kbdF(PG.areas_pet_top.v)} mil barriles por día, el ${pct(PG.areas_pet_top.pct)} del petróleo del país.`, "#f-areas-hidro"],
  ["¿Qué parte de los hogares cocina con gas de red?",
   `El ${pct(VV.pct_gas_red)} en el Censo 2022. ` + (CN.gas_nea.length ? `En ${lista(CN.gas_nea)}, menos de ${Math.ceil(CN.gas_nea_max)} de cada 100.` : ""), "#f-gas-hogares"],
  ["¿Cuánto prestan los bancos para comprar una vivienda?",
   `${n0(CN.hip_ult)} mil millones de pesos en créditos hipotecarios UVA en ${CN.hip_mes}. En todo ${CN.hip_anio}, ${n0(CN.hip_anual)} mil millones, contra ${n0(CN.hip_anual_min)} en ${CN.hip_anual_min_anio}, en pesos de ${CN.hip_mes}.`, "#f-hipotecas"],
  ["¿Cuánta electricidad consumen los hogares?",
   `En ${e.el_ult}, los hogares del país consumieron ${n0(e.el_pais)} kilovatios hora por habitante. En ${e.el_top[0]}, ${n0(e.el_top[1])}, y en ${e.el_bajo[0]}, ${n0(e.el_bajo[1])}.`, "#f-electricidad-provincias"],
  ["¿Cuánto gana en promedio un asalariado registrado del sector privado?",
   `En ${SA.mes}, ${n0(SA.pais)} pesos brutos por mes en el sector privado del país. En ${SA.top[0]}, ${n0(SA.top[1])}, y en ${SA.bajo[0]}, ${n0(SA.bajo[1])}.`, "#f-salarios"],
  ["¿Cuánto cobra un maestro de grado?",
   `En ${DC.trim}, ${n0(DC.pais)} pesos brutos por mes en promedio, con 10 años de antigüedad y jornada simple. Según la provincia, va de ${n0(DC.bajo[1])} en ${DC.bajo[0]} a ${n0(DC.top[1])} en ${DC.top[0]}.`, "#f-salario-docente"],
  ["¿Qué exporta la Argentina?",
   `${n0(SX.rubros.total)} millones de dólares en bienes en ${SX.rubros.anio}: el ${pct(SX.rubros.pct.moa)} manufacturas de origen agropecuario, el ${pct(SX.rubros.pct.moi)} de origen industrial, el ${pct(SX.rubros.pct.primarios)} productos primarios y el ${pct(SX.rubros.pct.combustibles)} combustibles y energía.`, "#f-exporta-rubros"],
  ["¿Adónde exporta la Argentina?",
   `En el ${SX.destinos.periodo}, ${lista(SX.destinos.top.slice(0, 3).map(t => `${t.n} (${pct(t.pct)})`))} fueron los primeros destinos.`, "#f-destinos"],
  ["¿Cuánto vende y cuánto compra la Argentina?",
   `En ${SX.balanza.anio}, ${n0(SX.balanza.expo)} millones de dólares de exportaciones de bienes y ${n0(SX.balanza.impo)} millones de importaciones: un saldo de ${saldoTx(SX.balanza.saldo)}.`, "#f-balanza"],
  ["¿Qué importa la Argentina?",
   `${n0(SX.importaciones.total)} millones de dólares en bienes en ${SX.importaciones.anio}: el ${pct(SX.importaciones.pct.intermedios)} bienes intermedios, el ${pct(SX.importaciones.pct.capital + SX.importaciones.pct.piezas)} bienes de capital con sus piezas y el ${pct(SX.importaciones.pct.consumo + SX.importaciones.pct.vehiculos)} bienes de consumo y autos.`, "#f-importaciones"],
  ["¿De dónde vienen las importaciones?",
   `De ${SX.origen.periodo}, ${lista(SX.origen.top.slice(0, 3).map(t => `${t.n} (${pct(t.pct)})`))} fueron los primeros orígenes.`, "#f-origen"],
  ["¿Cuál fue el saldo de la cuenta corriente del balance de pagos?",
   `En ${SX.cuenta_corriente.anio} ${SX.cuenta_corriente.total < 0 ? `salieron ${n0(-SX.cuenta_corriente.total)} millones de dólares más de los que entraron` : `entraron ${n0(SX.cuenta_corriente.total)} millones de dólares más de los que salieron`}: ` +
   `los bienes dejaron ${saldoTx(SX.cuenta_corriente.bienes)}, los servicios ${saldoTx(SX.cuenta_corriente.servicios)} y el ingreso primario (intereses, utilidades y dividendos) ${saldoTx(SX.cuenta_corriente.primario)}.`, "#f-cuenta-corriente"],
  ["¿Cuántas reservas tiene el Banco Central?",
   `${n0(SX.reservas.valor)} millones de dólares el ${fLarga(SX.reservas.fecha)}. Un año antes, ${n0(SX.reservas.hace_un_anio)} millones.`, "#f-reservas-bcra"],
  ["¿Cuánto paga un plazo fijo?",
   `${pct(BCR_PF.v)} nominal anual en promedio a 30 días el ${fLarga(BCR_PF.f)}, según el Banco Central. La ficha muestra también el dólar, las demás tasas, el dinero y los préstamos.`, "#f-bcra"],
  ["¿De qué se muere la gente en la Argentina?",
   `De ${CM.desde} a ${CM.hasta}, el ${pct(CMG[0].pct)} de las muertes fue por ${CM_FRASE[CMG[0].k]}. Ajustada por edad, la mortalidad más alta es la de ${CM.max} y la más baja, la de ${CM.min}.`, "#f-causas-muerte"],
  ["¿Cuánto va a crecer la población?",
   `${conSigno(PPY.var_pct)} entre ${PPY.anio} y ${PPY.anio_fin} en todo el país, de ${n1(PPY.hoy / 1e6)} a ${n1(PPY.fin / 1e6)} millones de personas, según las proyecciones del INDEC. La que más crece es ${PPY.max} (${conSigno(PPY.max_v)}) y la que menos, ${PPY.min} (${conSigno(PPY.min_v)}).`, "#f-poblacion-proy"],
  ["¿Cuántos homicidios hay por año?",
   `En ${SG.anio}, ${n0(SG.hom_victimas)} víctimas de homicidios dolosos, ${n1(SG.hom_tasa)} cada 100.000 habitantes. En ${SG.hom_max_anio}, el año más alto desde ${SG.anio_ini}, ${n1(SG.hom_max)}.`, "#f-homicidios"],
  ["¿Cuánto debe el Estado nacional?",
   `${n0(GBD.usd_millones)} millones de dólares al ${GBD.fecha}, el ${pct(GBD.pct)} del PBI, según la Secretaría de Finanzas.`, "#f-deuda"],
  ["¿En qué gasta la Nación?",
   `En ${GBN.anio}, el ${pct(GBN.gasto_tipos[0][1])} del gasto primario fue en ${inicialMin(GBN.gasto_tipos[0][0])} y el ${pct(GBN.gasto_tipos[1][1])} en ${inicialMin(GBN.gasto_tipos[1][0])}.`, "#f-cuentas-nacion"],
  ["¿Cuántas personas nacidas en otro país viven en la Argentina?",
   `${n0(MGC.personas)} en el Censo 2022, el ${pct(MGC.pct)} de la población. El país de nacimiento más frecuente, ${MGC.paises[0][0]}: ${pct(MGC.paises[0][2])}.`, "#f-nacidos-otro-pais"],
  ["¿Cuántos argentinos viven en otro país?",
   `${n0(MGO.personas)} personas nacidas en la Argentina a mediados de ${MGO.anio}, según las Naciones Unidas. El ${pct(MGO.top[0][2])}, en ${MGO.top[0][0]}.`, "#f-argentinos-exterior"],
  ["¿Cuánto subieron los precios en el último año?",
   `${pct(EIP.interanual)} en los doce meses hasta ${EIP.mes}, según el INDEC, y ${pct(EIP.mensual)} en el mes. La región con la suba más alta, ${REG_ART[EIP.reg_max[0]]}, con ${pct(EIP.reg_max[1])}.`, "#f-inflacion"],
  ["¿Cuántas personas piden refugio en la Argentina por año?",
   `En ${MGR.anio}, ${n0(MGR.solicitudes)} solicitudes, según la Comisión Nacional para los Refugiados. Ese año, la Comisión reconoció como refugiadas a ` +
   `${n0(MGR.reconocidas)} personas.`, "#f-refugio"],
  ["¿Venden más o menos los supermercados que hace un año?",
   `${ESU.interanual < 0 ? "Menos" : "Más"}: en ${ESU.mes}, descontada la inflación, las ventas fueron ${pct(Math.abs(ESU.interanual))} ` +
   `${ESU.interanual < 0 ? "menores" : "mayores"} que en ${ESU.mes_ant}, según el INDEC.`, "#f-supermercados"],
  ["¿Cuánto necesita un hogar para no ser pobre?",
   `${n0(ECB.cbt_hogar)} pesos por mes en ${ECB.mes} para un hogar de cuatro integrantes del Gran Buenos Aires, según la canasta básica total del INDEC.`, "#f-canastas"],
  ["¿Produce más o menos la industria que hace un año?",
   `${IND.ia < 0 ? "Menos" : "Más"}: en ${IND.mes}, la producción de la industria ${cambioPct(IND.ia)} frente a ${IND.mes_ant}, según el índice de producción industrial del INDEC.`, "#f-industria"],
  ["¿Con qué país tiene la Argentina el mayor déficit comercial?",
   `Entre los ${SX.socios.n} países con los que más comercia, con ${SX.socios.def[0]}: entre ${SX.socios.desde} y ${SX.socios.hasta}, la Argentina le compró ${n0(Math.abs(SX.socios.def[1]))} millones de dólares más de lo que le vendió, según el INDEC.`, "#f-socios"],
  ["¿Cuánto cuesta criar a un chico?",
   `${n0(ECR6.tot)} pesos por mes en ${ECR.mes} para un chico de 6 a 12 años, según la canasta de crianza del INDEC: bienes, servicios y tiempo de cuidado.`, "#f-crianza"],
  ["¿Le ganan los salarios registrados a la inflación?",
   `En los doce meses hasta ${ESR.mes}, descontada la inflación, el salario registrado del sector privado ${cambioPct(ESR.real_priv)} y el del sector público ${cambioPct(ESR.real_pub)}.`, "#f-salario-real"],
  ["¿Cuánta pobreza hay en cada región?",
   `En el ${PZA.semestre}, la pobreza iba del ${pct(PZA.reg_min[1])} en ${REG_ART[PZA.reg_min[0]]} al ${pct(PZA.reg_max[1])} en ${REG_ART[PZA.reg_max[0]]}, según la EPH del INDEC.`, "#f-pobreza-aglomerados"],
  ["¿De qué tamaño son las empresas?",
   `En ${EM.anio}, el ${pct(EM.tam_micro)} de las empresas privadas de industria, comercio y servicios eran microempresas y el ${pct(EM.tam_grandes)}, grandes, según el OEDE.`, "#f-empresas-tamano"],
  ["¿Cuánta gente busca trabajo y no consigue?",
   `En el ${DSO.ultimo}, el ${pct(DSO.pais_ultimo)} de las personas que trabajaban o buscaban trabajo en los 31 aglomerados urbanos estaba desocupada, según la EPH del INDEC.`, "#f-desocupacion"],
  ["¿Cuánto recibe cada provincia por coparticipación?",
   `En ${CPA.anio}, las provincias y CABA recibieron ${n2(CPA.pais_hab / 1e6)} millones de pesos por habitante por la coparticipación federal y otros impuestos nacionales. ` +
   `Fue el ${pct(CPA.pct_pais)} de sus ingresos.`, "#f-coparticipacion"],
  ["¿Dónde se crean más empresas?",
   `En ${SOC.anio} se constituyeron ${n0(SOC.total)} sociedades comerciales en el país, ${n1(SOC.pais)} cada 100.000 habitantes, según el Registro ` +
   `Nacional de Sociedades. El ${pct(SOC.pct_sas)} fueron SAS.`, "#f-sociedades"],
  ["¿Dónde hay más escuelas primarias por chico?",
   `En ${ESP.fecha}, en ${ESP.top[0]}, con ${n1(ESP.top[1])} escuelas primarias cada 1.000 chicos de 5 a 14 años, según el padrón oficial de ` +
   `escuelas. En todo el país, ${n1(ESP.pais)}, y la cifra más baja fue la de ${ESP.bajo[0]}, ${n1(ESP.bajo[1])}. Cuenta escuelas, no alumnos.`,
   "#f-escuelas-primarias"],
  ["¿A cuántos kilómetros de un hospital público quedan las escuelas rurales?",
   `La mitad de las ${n0(DHO.rurales)} escuelas rurales del país queda a más de ${n1(DHO.pais)} km en línea recta del hospital público con ` +
   `internación más cercano, y a más de ${n1(DHO.pais_ti)} km del más cercano con terapia intensiva. En ${DHO.top_ti[0]}, a más de ` +
   `${n1(DHO.top_ti[1])} km de la terapia intensiva.`, "#f-distancia-hospital"],
  ["¿Dónde hay más hospitales públicos por habitante?",
   `En ${HSP.fecha}, en ${HSP.top[0]}, con ${n1(HSP.top[1])} hospitales públicos con internación cada 100.000 habitantes, según el Registro Federal de ` +
   `Establecimientos de Salud. En todo el país, ${n1(HSP.pais)}, y la cifra más baja fue la de ${HSP.bajo[0]}, ${n1(HSP.bajo[1])}. Cuenta establecimientos, no camas.`,
   "#f-hospitales"],
  ["¿Dónde hay más médicos por habitante?",
   `A fines de ${MDC.anio}, en ${MDC.top[0]}, con ${n1(MDC.top[1])} médicos activos cada 10.000 habitantes, según el OFETHuS. En todo el país, ` +
   `${n1(MDC.pais)}, y la cifra más baja fue la de ${MDC.bajo[0]}, ${n1(MDC.bajo[1])}.`, "#f-medicos"],
  ["¿Cuánto monte natural perdió cada provincia?",
   `De ${MBS.ini} a ${MBS.fin}, la vegetación natural pasó del ${pct(MBS.nat_ini)} al ${pct(MBS.nat)} de la superficie del país, según MapBiomas. La ` +
   `que más perdió fue ${MBS.top[0][0]}.`, "#f-cobertura-suelo"],
  ["¿Cuántos accesos de telefonía fija hay cada 100 hogares?",
   `En el ${TF.trim}, ${n1(TF.pais)} en todo el país, según el ENACOM. En el ${TF.ini_trim}, ${n1(TF.pais_ini)}.`, "#f-telefonia"],
  ["¿Dónde dejan más la secundaria?",
   `De los alumnos de la secundaria de ${ABN.anio}, el ${pct(ABN.pais)} no se volvió a matricular en ${ABN.sig}, según la Secretaría de Educación. ` +
   `El abandono más alto fue el de ${ABN.top[0]}, el ${pct(ABN.top[1])}.`, "#f-abandono"],
  ["¿Qué provincias deben más por habitante?",
   `Al ${DPR.fecha_txt}, ${DPR.top[0]}, con ${pesosDeuda(DPR.top[1])} por habitante, según la Subsecretaría de Coordinación Fiscal Provincial. Las provincias ` +
   `y CABA debían ${pesosDeuda(DPR.pais_hab)} por habitante, el ${pct(DPR.pct_bonos)} en bonos.`, "#f-deuda-provincias"],
  ["¿Qué parte de las personas presas no tiene condena?",
   `Al 31 de diciembre de ${SG.sn_anio}, el ${pct(SG.sn_sin)} de las personas en cárceles no tenía condena. En ${SG.sn_ini}, el ${pct(SG.sn_sin_ini)}.`, "#f-sin-condena"],
  ["¿Cuántas personas están presas?",
   `Al 31 de diciembre de ${SG.sn_anio}, ${n0(SG.sn_personas)} personas en cárceles, ${n0(SG.sn_tasa)} cada 100.000 habitantes. En ${SG.sn_ini}, ${n0(SG.sn_personas_ini)}.`, "#f-carceles"],
  ["¿Qué parte de la electricidad usan las industrias y los grandes comercios?",
   `En ${e.el_ult}, el ${pct(e.els_pct.ind)} de la demanda eléctrica del país fue de industrias y grandes comercios. En ${e.els_pct_ind_top[0]}, el ${pct(e.els_pct_ind_top[1])}, ` +
   `y en ${e.els_pct_ind_bajo[0]}, el ${pct(e.els_pct_ind_bajo[1])}.`, "#f-electricidad-sectores"],
  ["¿Cuánto cuesta un litro de nafta?",
   `En ${CB.mes}, la mitad de las estaciones del país vendía la nafta súper a más de ${n0(CB.nafta)} pesos por litro. La mediana fue de ${n0(CB.nafta_alto[1])} en ${CB.nafta_alto[0]} y de ${n0(CB.nafta_bajo[1])} en ${CB.nafta_bajo[0]}.`, "#f-combustibles"],
  ["¿Cuánto se destina a subsidiar la energía?",
   `Según la Secretaría de Hacienda, en ${e.sub_pbi_anio} los subsidios económicos a la energía fueron el ${pct2(e.sub_pbi)} del producto interno bruto. En ${e.sub_pbi_max_anio}, el ${pct2(e.sub_pbi_max)}.`, "#f-subsidios"],
  ["¿Cuánto gas consume por año un usuario residencial?",
   `${n0(e.gas_pais)} metros cúbicos en promedio en ${e.gas_anio}. En ${e.gas_top[0][0]}, ${n0(e.gas_top[0][1])}, ${veces(e.gas_top[0][1], e.gas_pais)} veces el promedio del país.`, "#f-gas-consumo"],
  ["¿Cuántos hogares alquilan su vivienda?",
   `El ${pct(VV.pct_alquila)} en el Censo 2022: del ${pct(CN.viv_top.pct_alquila[1])} en ${CN.viv_top.pct_alquila[0]} al ${pct(CN.viv_low.pct_alquila[1])} en ${CN.viv_low.pct_alquila[0]}.`, "#f-vivienda"],
  ["¿Cuánto varía la mortalidad infantil entre provincias?",
   `En el promedio de ${mo.tri_act} murieron ${n1(mo.top_v)} de cada 1.000 nacidos vivos en ${mo.top} y ${n1(mo.low_v)} en ${mo.low}: ${veces(mo.top_v, mo.low_v)} veces más.`, "#f-mortalidad"],
  ["¿Cuántos años de esperanza de vida separan a las provincias?",
   `En ${nv.ev_anio}, ${n1(nv.ev_top_v - nv.ev_low_v)} años: ${n1(nv.ev_top_v)} en ${nv.ev_top} y ${n1(nv.ev_low_v)} en ${nv.ev_low}. El promedio de la OCDE fue ${n1(OC.esperanza_vida.ocde)} en ${OC.esperanza_vida.anio}.`, "#f-esperanza"],
  ["¿Qué parte de los hogares tiene cloacas?",
   `El ${pct(nv.censo.cloaca)} en el Censo 2022. Va del ${pct(nv.censo_top.cloaca[1])} en ${nv.censo_top.cloaca[0]} al ${pct(nv.censo_low.cloaca[1])} en ${nv.censo_low.cloaca[0]}.`, "#f-censo"],
  ["¿Dónde está la Argentina frente a la OCDE en mortalidad infantil?",
   `En ${mo.anio}, ${n1(mo.tasa)} muertes de menores de un año cada 1.000 nacidos vivos según la DEIS. En el promedio simple de los países de la OCDE fueron ${n1(OC.mortalidad_infantil.ocde)} en ${OC.mortalidad_infantil.anio}, según la estimación ${deOrganismo(OC.mortalidad_infantil.origen)}, que para la Argentina da ${n1(OC.mortalidad_infantil.arg)}.`, "#f-mortalidad"],
  ["¿Cuánto cambia lo que se aprende en matemática según la provincia?",
   `En ${ap.top}, el ${pct(ap.top_v)} de los chicos de 6° grado alcanzó un nivel satisfactorio o avanzado en Aprender ${ap.anio}. En ${ap.low}, el ${pct(ap.low_v)}.`, "#f-aprender"],
  ["¿Cuánto bajaron los nacimientos?",
   `En ${nac.anio_ult} se registraron ${n0(nac.n_ult)} nacimientos, ${pct(Math.abs(nac.caida))} menos que en ${nac.anio_pico}.`, "#f-nacimientos"],
  ["¿Cuánto empleo privado registrado hay en cada provincia?",
   `${n1(em.top_v)} asalariados registrados del sector privado cada 100 habitantes en ${em.top}${aclara("empleo_provincias.cada_100", em.top)} y ${n1(em.low_v)} en ${em.low}. El país tiene ${n1(em.cada_100_pais)}.`, "#f-empleo"],
  ["¿A qué distancia está la Argentina del promedio de la OCDE en PISA?",
   `A unos ${pz.dif_mat} puntos en matemática en ${pz.anio}: ${pz.mat} contra ${pz.ocde_mat}.`, "#f-pisa"],
  ["¿Cuántos adolescentes están en la secundaria?",
   `El ${pct(es.pais_fin)} en ${es.fin}, ${n1(es.pais_fin - es.pais_ini)} puntos más que en ${es.ini}. En ${es.low}, la más baja, el ${pct(es.low_v)}.`, "#f-escolarizacion"],
  ["¿Volvió el transporte público al nivel previo a la pandemia?",
   `En ${su.mes} se usaron ${n2(su.total_millones)} millones de tarjetas SUBE por día hábil. En los primeros días de marzo de 2020 eran ${n2(su.pre_millones)} millones.`, "#f-sube"],
  ["¿Qué parte de la electricidad consumen los hogares?",
   `El ${pct(e.pct_res_ult)} de la demanda del país en ${e.anio_ult}. En ${e.anio_ini} era el ${pct(e.pct_res_ini)}.`, "#f-hogares"],
  ["¿En qué mes se usa más electricidad?",
   `En ${e.mes_max}: ${pct(e.dif_max_min)} más que en ${e.mes_min}, el mes de menor demanda (promedio de ${e.meses_desde} a ${e.meses_hasta}).`, "#f-meses"],
  ["¿Qué provincia tiene más territorio protegido?",
   `${nt.top}: el ${pct(nt.top_v)} de su superficie está dentro de áreas protegidas. En ${nt.low}, el ${pct(nt.low_v)}.`, "#f-protegida"],
  ["¿Cuántos metros cuadrados protegidos hay por habitante?",
   `${n0(nt.m2_pais)} en todo el país. Van de ${n0(nt.m2_top_v)} m² en ${nt.m2_top} a ${n1(nt.m2_low_v)} m² en ${nt.m2_low}.`, "#f-protegida"],
  ["¿Cuál es el parque nacional más grande en tierra?",
   `${nt.pn_mayor}, creado en ${nt.pn_mayor_anio}, con ${n0(nt.pn_mayor_ha)} hectáreas.`, "#f-parques"],
  ["¿En qué área protegida se registraron más especies animales?",
   `En ${nt.esp_top}: ${n0(nt.esp_top_v)} especies. Le sigue ${nt.esp_2}, con ${n0(nt.esp_2_v)}.`, "#f-especies"],
  [`¿Volvió el turismo extranjero al nivel de ${tu.max_anio}?`,
   `En los doce meses a ${tu.doce_hasta} llegaron ${n0(tu.doce)} turistas no residentes, ${pct(Math.abs((tu.doce / tu.max - 1) * 100))} ${tu.doce < tu.max ? "menos" : "más"} que en ${tu.max_anio}.`, "#f-receptivo"],
  ["¿Cuánta pobreza hay en las ciudades del país?",
   `En el ${R.pobreza.sem}, el ${pct(R.pobreza.pob)} de las personas de los 31 aglomerados urbanos estaba bajo la línea de pobreza. El pico fue ${pct(R.pobreza.max)}, en el ${R.pobreza.max_sem}.`, "#f-pobreza"],
  ["¿Cuál es el parque nacional más visitado?",
   `${vpq.top}, con ${n0(vpq.top_v)} visitas en ${vpq.ult}. Le sigue ${vpq.dos}, con ${n0(vpq.dos_v)}.`, "#f-visitas-parque"],
  ["¿Qué es lo que más se pesca en el mar argentino?",
   `${pe.top[0]}: ${n0(pe.top_t[0])} toneladas en ${pe.anio}, el ${pct(pe.top_pct)} de todo lo desembarcado.`, "#f-pesca"],
  ["¿Se patentan más autos o más motos?",
   `En ${au.anio} se inscribieron ${n0(au.motos)} motos nuevas${au.moto_excluidos.length ? ` (sin contar las de ${lista(au.moto_excluidos)})` : ""} y ${n0(au.autos)} autos.`, "#f-patentes"],
  ["¿Volvieron los pasajeros al tren y al subte?",
   `En ${su.mes}, por día hábil, se usaron ${pct(Math.abs(su.tren_vs_pre))} ${su.tren_vs_pre < 0 ? "menos" : "más"} tarjetas SUBE en el tren y ${pct(Math.abs(su.subte_vs_pre))} ${su.subte_vs_pre < 0 ? "menos" : "más"} en el subte que en marzo de 2020.`, "#f-sube-modos"],
  [`¿Cuántos bebés se llamaron Lionel en ${cu.lionel_anio}?`,
   `${n0(cu.lionel_max)}, ${veces(cu.lionel_max, cu.lionel_prev)} veces los del año anterior (${n0(cu.lionel_prev)}).`, "#f-nombres"],
  ["¿Cuánta carne vacuna come un argentino por año?",
   `${n1(cu.carne_v)} kilos en ${cu.carne_anio}. En ${cu.carne_ini} eran ${n1(cu.carne_ini_v)}.`, "#f-carne"],
  ["¿Cuántos kilos de pollo vale un kilo de asado?",
   `${n1(cu.asado)} kilos en ${cu.asado_hasta}, en el Gran Buenos Aires. En ${cu.asado_ini_anio} eran ${n1(cu.asado_ini)}.`, "#f-carne"],
  [`¿Cuánto vino menos se vende que en ${cu.vino_ini}?`,
   `${pct(Math.abs(cu.vino_caida))} menos: ${n0(cu.vino_v)} millones de litros en ${cu.vino_anio} contra ${n0(cu.vino_ini_v)} millones.`, "#f-vino"],
  ["¿Cuántas bases tiene la Argentina en la Antártida?",
   `${ANT.arg}: ${ANT.arg_anual} funcionan todo el año y ${ANT.arg_verano}, solo en verano. La más antigua es Orcadas, de ${ANT.bases_ini}.`, "#f-ant-bases"],
  ["¿Cuántos países forman parte del Tratado Antártico?",
   `${ANT.partes}. ${ANT.consultivas} son partes consultivas, las que deciden en sus reuniones.`, "#f-ant-tratado"],
  ["¿Cuántas personas visitan la Antártida?",
   `${n0(ANT.tu)} en la temporada ${ANT.tu_fin}, con empresas de IAATO.`, "#f-ant-turismo"],
  ["¿Cuál es la montaña más alta del país?",
   `${nt.cu_top}, en ${nt.cu_top_prov}, con ${n0(nt.cu_top_v)} metros según el IGN. Le sigue ${nt.cu_2}, en ${nt.cu_2_prov}, con ${n0(nt.cu_2_v)}.`, "#f-cumbres"],
  ["¿Qué provincia tiene más glaciares?",
   `${cu.gl_top}, con ${n0(cu.gl_top_v)}. Le sigue ${cu.gl_2}, con ${n0(cu.gl_2_v)}.`, "#f-glaciares"],
  [`¿Cuál fue el año más cálido desde ${cu.cl_ini}?`,
   `${cu.cl_max_anio}, con una temperatura media ${n2(cu.cl_max)} °C por encima del valor de referencia.`, "#f-clima"],
  ["¿Cuántas toneladas de gases de efecto invernadero emite la Argentina?",
   `En ${GEI.anio}, ${n1(GEI.pais_mt)} millones de toneladas de CO₂ equivalente, ${n1(GEI.pais_t_hab)} por habitante. La energía explica el ` +
   `${pct(GEI.sector_pct.energia)}.`, "#f-emisiones"],
  ["¿Cómo cambió la maternidad adolescente?",
   `En ${nac.anio_ini}, ${n1(nac.pct_ini)} de cada 100 nacimientos eran de madres menores de 20 años. En ${nac.anio_ult}, ${n1(nac.pct_ult)}.`, "#f-adolescentes"],
  ["¿Quién estuvo más años en el Congreso desde 1983?",
   `${AC.top[0].nombre}: ${n1(AC.top[0].total)} años` + (AC.top[0].dip > 0 && AC.top[0].sen > 0 ? " entre Diputados y el Senado" : AC.top[0].sen > 0 ? " en el Senado" : " en Diputados") +
   `${AC.top[0].sigue ? ", y sigue en el cargo" : ""}. Le siguen ${AC.top[1].nombre} (${n1(AC.top[1].total)}) y ${AC.top[2].nombre} (${n1(AC.top[2].total)}).`, "#f-anios-congreso"],
  ["¿Cuántos fallos firma la Corte Suprema por año?",
   `${n0(R.justicia.corte.fallos)} en ${R.justicia.corte.hasta}, que cerraron ${n0(R.justicia.corte.resueltos)} casos. Ese año llegaron ${n0(R.justicia.corte.ingresados)} casos nuevos.`, "#f-corte-casos"],
  ["¿Cuántos jueces federales no tienen titular?",
   `El ${pct(R.justicia.federal.pct_sin_titular)} de los ${n0(R.justicia.federal.cargos)} cargos de juez federal, en ${R.justicia.federal.fecha}.`, "#f-jueces-federales"],
  ["¿Cuántas fiscalías federales hay?",
   `${n0(R.justicia.mp.fiscalias)} fiscalías y ${n0(R.justicia.mp.defensorias)} defensorías públicas oficiales de la Justicia Federal en ${R.justicia.mp.fecha}.`, "#f-fiscalias-federales"],
  ["¿Cuántos jueces tienen las justicias provinciales?",
   `${n0(R.justicia.prov.magistratura)} al 31 de octubre de ${R.justicia.prov.anio}, contando la justicia de paz: ${n1(R.justicia.prov.pais.magistratura)} cada 100.000 habitantes.`, "#f-justicia-provincial"],
];
/* "Más" (etapa 32, como el menú "More" de usafacts.org): una lista blanca debajo del botón, que termina la fila de la barra.
   En el celular ocupa la pantalla debajo de la barra y la página queda quieta detrás (clase menu-abierto en la raíz). Los temas que
   ya están en la barra se ven en la lista solo cuando la barra no los muestra. Desde la etapa 39 los cuatro grupos de la barra abren
   cada uno su lista con el mismo código, y abrir una cierra la que estaba abierta. Desde la Fase 2 (23 de octubre de 2026) la barra
   tiene Temas, Provincias, Historias, Herramientas y, desde el 2 de enero de 2027, Laboratorio, y "Más" pasó a ser "Menú", que se ve solo hasta 1080 píxeles */
const MENUS = [];
const menuBarra = (btn, panel) => {
  if (!btn || !panel) return;
  const raiz = document.documentElement;
  let t;
  const abierto = () => btn.getAttribute("aria-expanded") === "true";
  // en "Menú" las partes empiezan plegadas: lo primero que se ve es el nombre de una parte (summary). En Provincias, el campo que filtra
  const primero = () => [...panel.querySelectorAll("input, a, summary, button")].find(a => a.offsetParent);
  // alineada con el botón, sin pasarse del borde derecho del contenido. Temas ocupa todo el ancho del contenido, con sus bordes sobre los de la página
  const ubicar = () => {
    const b = btn.getBoundingClientRect(), caja = btn.closest(".envoltura"), c = caja.getBoundingClientRect(), m = parseFloat(getComputedStyle(caja).paddingLeft);
    const izq = c.left + m, der = c.right - m;
    if (panel.classList.contains("grupo-panel")) { panel.style.width = `${der - izq}px`; panel.style.setProperty("--menu-izq", Math.round(izq) + "px"); return; }
    panel.style.setProperty("--menu-izq", Math.round(Math.max(12, Math.min(b.left - 12, der - (panel.offsetWidth || 0)))) + "px");
  };
  // los botones de la barra están fijos arriba: sin preventScroll, Chrome corre la página para "mostrarlos" al darles el foco
  const abrir = (foco = true) => {
    MENUS.forEach(m => m !== yo && m.abierto() && m.cerrar(false));
    clearTimeout(t); panel.hidden = false; ubicar(); btn.setAttribute("aria-expanded", "true"); raiz.classList.add("menu-abierto");
    requestAnimationFrame(() => panel.classList.add("abierto")); if (foco) primero().focus({preventScroll: true});
  };
  // con el mouse (rediseño de la navegación, 28 de noviembre de 2026): con un menú de la barra abierto, apoyar el puntero 160 ms sobre otro
  // lo abre en su lugar, sin mover el foco. Nunca abre uno con todo cerrado: abrir es siempre un clic o un toque
  // porPaso: lo abrió el mouse al pasar. El clic que suele seguir no lo cierra: lo deja abierto
  let tPaso, porPaso = false;
  if (btn.classList.contains("grupo-btn")) {
    btn.addEventListener("pointerenter", ev => {
      if (ev.pointerType !== "mouse" || abierto() || !MENUS.some(m => m.abierto() && m.barra)) return;
      tPaso = setTimeout(() => { abrir(false); porPaso = true; }, 160);
    });
    btn.addEventListener("pointerleave", () => clearTimeout(tPaso));
  }
  const cerrar = (volver) => {
    porPaso = false; panel.classList.remove("abierto"); btn.setAttribute("aria-expanded", "false"); raiz.classList.remove("menu-abierto");
    t = setTimeout(() => panel.hidden = true, 160); if (volver) btn.focus({preventScroll: true});
  };
  btn.addEventListener("click", () => { if (porPaso && abierto()) { porPaso = false; return; } porPaso = false; abierto() ? cerrar(true) : abrir(); });
  panel.addEventListener("click", ev => { if (ev.target.closest("a")) cerrar(false); });
  document.addEventListener("keydown", ev => { if (ev.key === "Escape" && abierto()) cerrar(true); });
  document.addEventListener("pointerdown", ev => { if (abierto() && !panel.contains(ev.target) && !btn.contains(ev.target)) cerrar(false); });
  // el panel va después de la barra en la página: con Tab se entra desde el botón, con Mayúscula y Tab se vuelve a él, y si el
  // foco sale hacia otro lugar de la página el menú se cierra
  btn.addEventListener("keydown", ev => { if (ev.key === "Tab" && !ev.shiftKey && abierto()) { ev.preventDefault(); primero().focus({preventScroll: true}); } });
  panel.addEventListener("keydown", ev => { if (ev.key === "Tab" && ev.shiftKey && document.activeElement === primero()) { ev.preventDefault(); btn.focus({preventScroll: true}); } });
  panel.addEventListener("focusout", ev => { const a = ev.relatedTarget; if (abierto() && a && !panel.contains(a) && a !== btn) cerrar(false); });
  addEventListener("resize", () => { if (abierto()) ubicar(); });
  const yo = {abierto, cerrar, barra: btn.classList.contains("grupo-btn")};
  MENUS.push(yo);
};
/* el filtro de Provincias (rediseño de la navegación, 28 de noviembre de 2026): esconde las jurisdicciones que no coinciden con lo escrito,
   sin mirar tildes ni mayúsculas ("rio" da Río Negro). Enter abre la primera que queda y la flecha hacia abajo pasa a la lista. Un aviso
   para lectores de pantalla dice cuántas quedan */
// En el menú Provincias de la barra (1 de diciembre de 2026, maqueta combinada) el campo va en la tarjeta de la derecha (.mx-filtro): las que no
// coinciden se apagan en lugar de esconderse (las cinco regiones no se mueven). Si queda una, la tarjeta dice su nombre y el botón lleva a ella,
// y si no queda ninguna, la tarjeta lo dice con el mismo aviso que leen los lectores de pantalla
document.querySelectorAll(".prov-filtro").forEach(caja => {
  const ent = caja.querySelector("input"), lista = document.getElementById(ent.getAttribute("aria-controls")), aviso = caja.querySelector(".prov-vacio");
  const st = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const apaga = caja.classList.contains("mx-filtro"), tarj = caja.closest(".mx-tarj"), base = tarj?.querySelector(".mx-tarj-t").textContent;
  const filas = () => [...lista.querySelectorAll("li")].filter(li => !apaga || li.querySelector("a[data-cod]"));
  const fuera = li => apaga ? li.classList.contains("mx-fuera") : li.hidden;
  const visibles = () => filas().filter(li => !fuera(li)).map(li => li.querySelector("a"));
  caja.hidden = false;
  ent.addEventListener("input", () => {
    const q = st(ent.value);
    filas().forEach(li => { const no = !!q && !st(li.textContent).includes(q); if (apaga) li.classList.toggle("mx-fuera", no); else li.hidden = no; });
    const n = visibles().length;
    if (apaga) {
      const tit = tarj.querySelector(".mx-tarj-t"), btn = tarj.querySelector(".mx-pill"), una = q && n === 1 ? visibles()[0] : null;
      tit.textContent = una ? una.textContent.trim() : q && !n ? tr("Ninguna jurisdicción coincide") : base;
      btn.setAttribute("href", una ? una.getAttribute("href") : btn.dataset.ir);
    }
    lista.classList.toggle("filtrada", !!q);
    aviso.textContent = !q ? "" : n ? (n === 1 ? tr("Queda 1 jurisdicción") : tr("Quedan {n} jurisdicciones").replace("{n}", n)) : tr("Ninguna jurisdicción coincide");
    caja.classList.toggle("sin-nada", !!q && !n);
  });
  ent.addEventListener("keydown", ev => {
    // en la barra el campo está dentro de la lista (#mc-prov-cajas): sin stopPropagation, la lista volvía a mover el foco y salteaba la primera
    if (ev.key === "Enter") { ev.preventDefault(); ev.stopPropagation(); visibles()[0]?.click(); }
    else if (ev.key === "ArrowDown") { ev.preventDefault(); ev.stopPropagation(); visibles()[0]?.focus(); }
  });
  // arriba y abajo recorren la lista filtrada, y desde la primera se vuelve al campo
  lista.addEventListener("keydown", ev => {
    if (ev.key !== "ArrowDown" && ev.key !== "ArrowUp") return;
    const v = visibles(), i = v.indexOf(document.activeElement);
    if (i < 0) return;
    ev.preventDefault();
    if (ev.key === "ArrowUp" && i === 0) ent.focus(); else v[Math.max(0, Math.min(v.length - 1, i + (ev.key === "ArrowDown" ? 1 : -1)))].focus();
  });
});
/* la barra lateral de las páginas de tema (rediseño de la navegación, 28 de noviembre de 2026, en todos los temas desde el 8 de diciembre; la escribe lateral() en
   03). Acá: "En esta página" con las preguntas de las fichas tal como se leen (solo anclas que existen), la ficha que se está leyendo
   marcada al bajar, y el botón que la pliega, con la preferencia guardada en el navegador (clave con versión, por si cambia) */
(() => {
  const lat = document.getElementById("lateral");
  if (!lat) return;
  const sec = lat.closest("section"), btn = lat.querySelector(".lat-btn"), toc = lat.querySelector(".lat-toc"), lista = toc.querySelector("ul");
  const fichas = [...sec.querySelectorAll("article.ficha[id]")].filter(f => f.querySelector("h2"));
  lista.innerHTML = fichas.map(f => `<li><a href="#${f.id}">${esc(f.querySelector("h2").textContent.trim())}</a></li>`).join("");
  toc.hidden = !fichas.length;
  const enlaces = [...lista.querySelectorAll("a")];
  const marcar = a => enlaces.forEach(x => x === a ? x.setAttribute("aria-current", "location") : x.removeAttribute("aria-current"));
  const adentro = new Set();
  const vigia = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) adentro.add(e.target); else adentro.delete(e.target); });
    const i = fichas.findIndex(f => adentro.has(f));
    if (i >= 0) marcar(enlaces[i]);
  }, {rootMargin: "-25% 0px -60% 0px"});
  fichas.forEach(f => vigia.observe(f));
  const CLAVE_LAT = "datina.lateral.v1";
  const plegar = (no, guardar) => {
    sec.classList.toggle("lateral-plegada", no);
    btn.setAttribute("aria-expanded", String(!no));
    btn.querySelector(".lat-btn-txt").textContent = no ? tr("Mostrar el índice") : tr("Ocultar el índice");
    if (guardar) try { localStorage.setItem(CLAVE_LAT, no ? "plegada" : "abierta"); } catch (_) {}
  };
  let guardada = null;
  try { guardada = localStorage.getItem(CLAVE_LAT); } catch (_) {}
  plegar(guardada === "plegada", false);
  btn.addEventListener("click", () => plegar(btn.getAttribute("aria-expanded") === "true", true));
})();
/* un botón que abre un menú de la barra (el de "Las 24 jurisdicciones" en el costado de cada provincia) */
document.querySelectorAll("[data-abre]").forEach(b => b.addEventListener("click", ev => { ev.stopPropagation(); document.getElementById(b.dataset.abre)?.click(); }));
/* "Menú": una parte abierta por vez (el atributo name de details lo hace solo en los navegadores nuevos), y el buscador de arriba abre la
   lupa, el mismo buscador de la barra */
document.querySelectorAll("details[name]").forEach(d => d.addEventListener("toggle", () => {
  if (d.open) document.querySelectorAll(`details[name="${d.getAttribute("name")}"]`).forEach(o => { if (o !== d) o.open = false; });
}));
document.querySelector("[data-abre-lupa]")?.addEventListener("click", () => {
  MENUS.forEach(m => m.abierto() && m.cerrar(false));
  document.getElementById("lupa-btn")?.click();
});
menuBarra(document.getElementById("menu-btn"), document.getElementById("menu-panel"));
document.querySelectorAll(".grupo-btn").forEach(b => menuBarra(b, document.getElementById(b.getAttribute("aria-controls"))));

/* ---------- artículos ----------
   Están en scripts/partes/articulos.js (plan técnico, fase 5, 25 de noviembre de 2026): sus cuentas (ART y ART_SERIE), sus textos, sus páginas
   y lo que el armado escribe de ellos fuera de sus páginas (DATINA_ARMADO_ARTICULOS: las tarjetas de la portada, las respuestas de Artículos y
   "Artículos con este dato" en el pie de cada ficha). La piden solo las páginas de los artículos (a-*.html, PARTE_EN en 03), y datina.js la corre
   acá. Quedan en el núcleo el nombre de cada sección (SEC y nombreSec), que usan la lupa y las fichas en todas las páginas: la lupa lee los
   artículos del índice del sitio (SITIO.articulos, con su bajada) */
const SEC = Object.fromEntries(SITIO.secciones.map(([id, t, p, x, herr, f, a, c]) => [id, {id, t, p, x, herr, f, a, c}]));
const nombreSec = id => SEC[id]?.t || "";
parte("articulos");  // los artículos, en sus páginas: scripts/partes/articulos.js
/* la página Artículos (etapa 5 del plan de mejora): los filtros por tema. El constructor escribe las tarjetas, los dos bloques y los botones
   (ocultos sin JavaScript), y el armado, la respuesta de cada artículo (arriba) */
// (en inglés, scripts/en/partes/articulos.js)
const ARTICULOS_TX = textosDe("articulos", {
  cuenta: (n, tema) => `${n} ${n === 1 ? "artículo" : "artículos"}${tema ? ` de ${tema}` : ""}.`,
});
const artFiltros = document.querySelector("#art-grid .art-filtros");
if (artFiltros) {
  const lista = document.getElementById("art-grid"), cuenta = lista.querySelector(".art-cuenta");
  artFiltros.hidden = false;
  artFiltros.addEventListener("click", ev => {
    const b = ev.target.closest("button[data-grupo]"); if (!b) return;
    artFiltros.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    lista.querySelectorAll(".art-card").forEach(c => { c.hidden = !!b.dataset.grupo && c.dataset.grupo !== b.dataset.grupo; });
    lista.querySelectorAll(".art-bloque").forEach(s => { s.hidden = !s.querySelector(".art-card:not([hidden])"); });
    const n = lista.querySelectorAll(".art-card:not([hidden])").length;
    cuenta.textContent = ARTICULOS_TX.cuenta(n, b.dataset.grupo ? b.textContent : "");
  });
}
/* "Artículos con este dato" (Fase 2, paso 4): lo escribe el armado al final del pie de cada ficha que usa un artículo (desde el 25 de noviembre
   de 2026, DATINA_ARMADO_ARTICULOS, en scripts/partes/articulos.js). Al cargar, datina.js suma al pie la fuente con sus enlaces y las acciones: el párrafo vuelve al
   final, debajo de las acciones, donde lo dejaba cuando lo armaba él */
document.querySelectorAll("article.ficha").forEach(f => { const pie = f.querySelector(".pie"), p = pie?.querySelector(":scope > .pie-arts"); if (p) pie.append(p); });
/* datos destacados de la portada (Fase 2, paso 2, elegidos por el autor el 23 de octubre de 2026): la cifra destacada de cuatro fichas,
   la misma que muestra cada ficha (CLAVE). El constructor deja la pregunta y el enlace, y el lugar de la cifra reservado */
// en la página de datos destacados, la fecha de las cifras cuyo texto no la dice porque en su ficha va en la descripción, siempre desde el resumen. Tres no la
// llevan porque su fuente no da una (SIN_ANIO en la prueba de páginas): especies, glaciares y reclamos antárticos
const FECHA_DD = {
  "f-ant-bases": () => `Según COMNAP, en ${ANT.comnap_fecha}`,
  "f-ant-paises": () => `Según COMNAP, en ${ANT.comnap_fecha}`,
  "f-ant-tratado": () => `El último país se sumó en ${ANT.tr_ult_anio}`,
  // la superficie protegida (24 de noviembre de 2026): la de todas las áreas creadas hasta la última
  "f-parques": () => `Con las áreas creadas hasta ${nt.pn_ultima_anio}`,
};
// en inglés, las mismas frases ("FECHA_DD" en scripts/en/comun.js)
if (IDIOMA === "en") enIngles("FECHA_DD", FECHA_DD);
document.querySelectorAll(".pb-dato[data-clave], .dd-dato[data-clave]").forEach(a => {
  const id = a.dataset.clave, c = CLAVE[id];
  if (IDIOMA === "en" && c) EN.cubierto("CLAVE", [id]);
  // algunas cifras faltan si su fuente no llegó: en la lista, el dato no queda con la pregunta sola
  if (!c) { if (a.classList.contains("dd-dato")) a.hidden = true; return; }
  // la cifra en su línea y la unidad con lo que mide y su año en la de abajo: "2.151.327 pesos" corrido con su texto se leía mal. "N.º 21" y el menos tipográfico son cifra
  const [, num, resto] = String(c[0]).match(/^((?:N\.º |US\$)?[+\u2212-]?[\d.,]+%?(?: mil millones| millones| million| billion| thousand| mil)?)\s*(.*)$/) || [, c[0], ""];
  const fecha = a.classList.contains("dd-dato") && FECHA_DD[id];
  a.querySelector(".c-num, .pb-dato__cifra").innerHTML = num;
  a.querySelector(".c-txt, .pb-dato__ctx").innerHTML = (resto ? resto + " " : "") + c[1] + (fecha ? `. ${fecha()}` : "");
});
// El pie de cada dato destacado de la portada (opción B, diseño del autor, 28 de diciembre de 2026): un gráfico chico, del mismo alto en las doce, según
// lo que hay para comparar. Tendencia: dos momentos de una serie. Rango: la provincia más baja, la más alta y el valor del país. Barras: dos categorías.
// Partes: dos partes que suman el total. Todo sale del resumen y de las tablas de las fichas. Con una provincia elegida, los de rango y el del petróleo
// suman la suya. Si falta una tabla o un dato, queda la frase que dice lo mismo
// Rango: [la tabla, la columna, el formato, el valor del país]. Los homicidios no van por provincia (decisión del autor del 28 de diciembre de 2026): la
// ficha los da en el promedio de tres años, y el país de ese promedio (4,0) no era la cifra de arriba, que es de un año (3,6). Van desde el comienzo de la
// serie. La pobreza va en rango, pero entre aglomerados y desde el resumen (PIE_DEST). La unidad, el comienzo de la frase y el título están en
// TXP.destacados.rango (más abajo)
const RANGO_DEST = {
  "f-esperanza": [() => T.esperanza_vida_provincias, "total", v => n1(v), () => nv.ev_pais],
  "f-salarios": [() => T.salarios_provincias, "salario", v => n2(v / 1e6), () => SA.pais],
  "f-combustibles": [() => T.combustibles_provincias, "nafta", n0, () => CB.nafta],
};
// los que no cambian por provincia (6 de noviembre de 2026): el dato que mejor acompaña a la cifra. En las personas presas, el año inicial y no las provincias:
// la más baja es Neuquén, con 0,0%, y en una sola línea se lee como un error. En la desocupación (10 de noviembre de 2026), el último trimestre contra el
// mismo de un año antes y no las ciudades: la más baja, menos del 1%, también se leería como un error
const APOYO_DEST = {
  "f-desocupacion": () => `En el ${DSO.ultimo}, ${pct(DSO.pais_ultimo)}` + (DSO.pais_anio_antes != null ? `, contra ${pct(DSO.pais_anio_antes)} un año antes.` : "."),
  "f-jueces-federales": () => `En ${R.justicia.federal.fecha_ant} era ${pct(R.justicia.federal.pct_sin_titular_ant)}.`,
  "f-nacimientos": () => `Son ${pct(Math.abs(nac.caida))} ${nac.caida < 0 ? "menos" : "más"} que en ${nac.anio_pico}, cuando hubo ${n0(nac.pico)}.`,
  "f-inflacion": () => `El rubro que más subió fue ${inicialMin(EIP.div_max[0])}: ${pct(EIP.div_max[1])}.`,
  "f-homicidios": () => `En ${SG.anio_ini} eran ${n1(SG.hom_ini)}.`,
  "f-pobreza": () => `Un año antes, ${pct(R.pobreza.pob_prev)}. El máximo fue ${pct(R.pobreza.max)}, en el ${R.pobreza.max_sem}.`,
  "f-sin-condena": () => `En ${SG.sn_ini} era ${pct(SG.sn_sin_ini)}.`,
  "f-ant-bases": () => `Según COMNAP, en ${ANT.comnap_fecha}${ANT.anual_top === "Argentina" ? ", ningún otro país tenía tantas abiertas todo el año" : ""}.`,
};
enIngles("APOYO_DEST", APOYO_DEST);
const destTrim = t => String(t).replace(/^(primer|segundo|tercer|cuarto) trimestre de /, (m, o) => ({primer: "1.er", segundo: "2.º", tercer: "3.er", cuarto: "4.º"})[o] + " trim. ");
const destMes = t => String(t).replace(/^([a-zé]+) de (\d{4})$/, (m, mes, a) => `${mes.slice(0, 3)}. ${a}`);
// los textos de los datos destacados de la portada (paso 5 del inglés, 28 de noviembre de 2026): los títulos y los nombres de cada pie, la unidad y
// el título de los que comparan provincias, las frases que quedan si no hay gráfico y los rótulos del carrusel. La portada en inglés los reemplaza
// (scripts/en/partes/inicio.js) sin tocar los datos, que siguen en RANGO_DEST y PIE_DEST
const TXD = textosDe("destacados", {
  // RANGO_DEST: [la unidad del valor, el comienzo de la frase, el título del pie]
  rango: {"f-esperanza": [" años", "Por provincia", () => "Por provincia, en años"],
    "f-salarios": [" millones de pesos", "Por provincia", () => "Por provincia, millones de pesos"],
    "f-combustibles": [" pesos", "Por provincia", () => "Por provincia, pesos por litro"]},
  // el contexto que no entra en los tres renglones de la portada (el de CLAVE sigue entero en su ficha y en Datos destacados). El texto lo eligió el autor
  // el 28 de diciembre de 2026: cortado, no se llegaba a leer que la cifra es un promedio, y el pie da la de un solo trimestre
  ctx: {"f-desocupacion": () => `de quienes trabajan o buscan trabajo, promedio de los cuatro trimestres hasta el ${DSO.ultimo}`},
  // los nombres que no entran en una línea del pie
  nom: s => ({"Santiago del Estero": "Sgo. del Estero", "Tierra del Fuego, Antártida e Islas del Atlántico Sur": "Tierra del Fuego"})[s] || s,
  rubro: s => ({"Vivienda, agua, electricidad, gas y otros combustibles": "Vivienda, agua, luz y gas"})[s] || s,
  // el valor del país en los pies de rango: en la nafta la cifra es una mediana de surtidores, no un promedio
  medio: id => id === "f-combustibles" ? "Mediana" : "País",
  inflacion: "Suba en doce meses, por rubro", general: "Nivel general",
  nacimientos: "Nacimientos registrados", homicidios: "Víctimas cada 100.000 habitantes",
  pobreza: "Por aglomerado urbano", total: "Total", desocupacion: "Desocupación en un trimestre",
  jueces: "Cargos sin juez titular", sinCondena: "Personas presas sin condena", bases: "Cuándo funcionan", todoElAnio: "Todo el año", verano: "Solo en verano",
  resto: "Resto del país", trim: destTrim, fecha: mayus, mesCorto: s => mayus(destMes(s)),
  // lo que se resalta en el contexto: un dato bueno o un máximo (CLAVE["f-petroleo"])
  record: /el valor más alto de la serie/,
  petroleoTit: (desde, hasta) => `De ${destMes(desde)} a ${destMes(hasta)}`,
  // las frases, si las filas no se pueden armar
  petroleo: fp => `El ${pct(PG.top_pct)} salió de ${PG.top} entre ${PG.v_desde} y ${PG.v_hasta}.` + (!NOMBRES[prov] || fp?.territorio === PG.top ? "" :
    fp && fp.pct_pet_pais > 0 ? ` ${NOMBRES[prov]}: ${pct(fp.pct_pet_pais)}.` : ` ${NOMBRES[prov]} no produce petróleo.`),
  rango_frase: (ini, u, f, k, lo, hi, fp) => `${ini}, de ${f(lo[k])}${u} en ${lo.territorio} a ${f(hi[k])} en ${hi.territorio}.` +
    (fp && fp !== lo && fp !== hi ? ` ${fp.territorio}: ${f(fp[k])}.` : ""),
  // el carrusel
  rotulo: (i, n, total) => n === 1 ? `Dato ${i + 1} de ${total}` : `Datos ${i + 1} a ${Math.min(i + n, total)} de ${total}`,
  cuenta: (i, total) => `${i + 1} de ${total}`,
});
// la fecha del dato, arriba a la derecha: el año o el mes. El semestre y el trimestre los dice el contexto, que no entran en ese lugar
const FECHA_DEST = {
  "f-nacimientos": () => nac.anio_ult, "f-salarios": () => TXD.mesCorto(SA.mes), "f-homicidios": () => SG.anio, "f-petroleo": () => TXD.mesCorto(PG.mes),
  "f-esperanza": () => nv.ev_anio, "f-inflacion": () => TXD.mesCorto(EIP.mes), "f-sin-condena": () => SG.sn_anio, "f-ant-bases": () => TXD.mesCorto(ANT.comnap_fecha),
  "f-pobreza": () => R.pobreza.sem.match(/\d{4}$/)[0], "f-desocupacion": () => DSO.ultimo.match(/\d{4}$/)[0],
  "f-jueces-federales": () => TXD.mesCorto(R.justicia.federal.fecha), "f-combustibles": () => TXD.mesCorto(CB.mes),
};
// lo que lleva cada pie. t: tendencia, [desde, hasta], cada uno con su nombre, su valor y cómo se escribe. b: barras. p: partes, en porcentaje del total
const PIE_DEST = {
  // la variación, solo en los nacimientos: en las demás la serie ya es un porcentaje, y un porcentaje de otro se lee mal
  "f-nacimientos": () => ({t: TXD.nacimientos, var: (nac.caida < 0 ? "−" : "+") + pct(Math.abs(nac.caida)),
    filas: [{n: nac.anio_pico, v: nac.pico, x: n0(nac.pico)}, {n: nac.anio_ult, v: nac.n_ult, x: n0(nac.n_ult)}]}),
  // desde el primer año de la serie y no desde el más alto, que agrandaría la baja
  "f-homicidios": () => ({t: TXD.homicidios, filas: [{n: SG.anio_ini, v: SG.hom_ini, x: n1(SG.hom_ini)}, {n: SG.anio, v: SG.hom_tasa, x: n1(SG.hom_tasa)}]}),
  // entre los aglomerados, del mismo semestre que la cifra. El del medio es el total de los 31 aglomerados, no el del país
  "f-pobreza": () => PZA.semestre === R.pobreza.sem ? {r: TXD.pobreza, filas: [{n: TXD.nom(PZA.ag_min[0]), v: PZA.ag_min[1], x: pct(PZA.ag_min[1])},
    {n: TXD.total, v: R.pobreza.pob, x: pct(R.pobreza.pob)}, {n: TXD.nom(PZA.ag_max[0]), v: PZA.ag_max[1], x: pct(PZA.ag_max[1])}]} : null,
  "f-desocupacion": () => ({t: TXD.desocupacion, filas: [{n: TXD.trim(DSO.ultimo.replace(/\d{4}$/, a => a - 1)), v: DSO.pais_anio_antes, x: pct(DSO.pais_anio_antes)},
    {n: TXD.trim(DSO.ultimo), v: DSO.pais_ultimo, x: pct(DSO.pais_ultimo)}]}),
  "f-jueces-federales": () => ({t: TXD.jueces, filas: [{n: TXD.fecha(R.justicia.federal.fecha_ant), v: R.justicia.federal.pct_sin_titular_ant, x: pct(R.justicia.federal.pct_sin_titular_ant)},
    {n: TXD.fecha(R.justicia.federal.fecha), v: R.justicia.federal.pct_sin_titular, x: pct(R.justicia.federal.pct_sin_titular)}]}),
  "f-sin-condena": () => ({t: TXD.sinCondena, filas: [{n: SG.sn_ini, v: SG.sn_sin_ini, x: pct(SG.sn_sin_ini)}, {n: SG.sn_anio, v: SG.sn_sin, x: pct(SG.sn_sin)}]}),
  "f-inflacion": () => ({b: TXD.inflacion, filas: [{n: TXD.general, v: EIP.interanual, x: pct(EIP.interanual)}, {n: TXD.rubro(EIP.div_max[0]), v: EIP.div_max[1], x: pct(EIP.div_max[1])}]}),
  // las que abren todo el año y las que abren solo en verano son todas las del país: si no suman la cifra, no hay partes que mostrar
  "f-ant-bases": () => ANT.arg_anual + ANT.arg_verano === ANT.arg ? {p: TXD.bases, filas: [{n: TXD.todoElAnio, v: 100 * ANT.arg_anual / ANT.arg, x: n0(ANT.arg_anual)},
    {n: TXD.verano, v: 100 * ANT.arg_verano / ANT.arg, x: n0(ANT.arg_verano)}]} : null,
  "f-petroleo": () => {
    const fp = NOMBRES[prov] && prov !== COD_PROV[PG.top] && T.hidrocarburos_provincias.find(x => x.codigo_indec === prov);
    return {p: TXD.petroleoTit(PG.v_desde, PG.v_hasta), filas: [{n: TXD.nom(PG.top), v: PG.top_pct, x: pct(PG.top_pct)}, {n: TXD.resto, v: 100 - PG.top_pct, x: pct(100 - PG.top_pct)}],
      prov: fp && fp.pct_pet_pais > 0 ? {n: TXD.nom(NOMBRES[prov]), x: pct(fp.pct_pet_pais)} : null};
  },
};
const filasDe = ([tabla, k]) => tabla().filter(x => x.codigo_indec !== "00" && x[k] != null).sort((a, b) => a[k] - b[k]);
const pieRango = id => {
  const r = RANGO_DEST[id], [, k, f, pais] = r, filas = filasDe(r), lo = filas[0], hi = filas[filas.length - 1], fp = filas.find(x => x.codigo_indec === prov);
  const fila = x => ({n: TXD.nom(x.territorio), v: x[k], x: f(x[k])});
  return {r: TXD.rango[id][2](), filas: [fila(lo), {n: TXD.medio(id), v: pais(), x: f(pais())}, fila(hi)], prov: fp && fp !== lo && fp !== hi ? fila(fp) : null};
};
const pieHTML = o => {
  const [a, b, c] = o.filas, punta = f => `<span>${f.n} <b>${f.x}</b></span>`, dicho = o.filas.map(f => `${f.n}, ${f.x}`).join(". ");
  const tit = `<span class="pb-pie__tit"><span>${o.t || o.r || o.b || o.p}</span>${o.var ? `<b>${o.var}</b>` : ""}</span>`;
  const suya = o.prov ? `<span class="pb-pie__prov"><span>${o.prov.n} <b>${o.prov.x}</b></span></span>` : "";
  if (o.t) {
    const y = v => (39 - 34 * v / Math.max(a.v, b.v)).toFixed(1);
    return tit + `<svg viewBox="0 0 230 40" preserveAspectRatio="none" role="img" aria-label="${o.t}. ${dicho}"><path class="pb-tend__eje" d="M0 39.5H230"/>` +
      `<path class="pb-tend__linea" d="M5 ${y(a.v)}L225 ${y(b.v)}"/><path class="pb-tend__ini" d="M5 ${y(a.v)}h0"/><path class="pb-tend__fin" d="M225 ${y(b.v)}h0"/></svg>` +
      `<span class="pb-pie__ext">${punta(a)}${punta(b)}</span>`;
  }
  if (o.r) {
    const p = v => (100 * (v - a.v) / (c.v - a.v)).toFixed(1) + "%";
    return tit + `<span class="pb-rango" style="--p:${p(b.v)}${o.prov ? `;--e:${p(o.prov.v)}` : ""}" role="img" aria-label="${dicho}"><span class="pb-rango__prom">${b.n} <b>${b.x}</b></span>` +
      `<span class="pb-rango__eje"></span><i class="pb-rango__min"></i><i class="pb-rango__med"></i><i class="pb-rango__max"></i>${o.prov ? '<i class="pb-rango__prov"></i>' : ""}</span>` +
      `<span class="pb-pie__ext">${punta(a)}${punta(c)}</span>` + suya;
  }
  if (o.b) {
    const max = Math.max(a.v, b.v);
    return tit + o.filas.map(f => `<span class="pb-barra${f.v === max ? " pb-barra--mayor" : ""}" style="--v:${(100 * f.v / max).toFixed(1)}%"><span class="pb-barra__txt"><span>${f.n}</span><b>${f.x}</b></span>` +
      `<span class="pb-barra__pista"><span class="pb-barra__valor"></span></span></span>`).join("");
  }
  return tit + `<span class="pb-partes" role="img" aria-label="${dicho}"><i style="--v:${a.v.toFixed(1)}%"></i><i></i></span><span class="pb-pie__ext">${punta(a)}${punta(b)}</span>` + suya;
};
// un pie se dibuja solo con todos sus números: las tendencias y las barras parten de cero (ningún valor negativo) y en el rango el país queda entre las puntas
const pieBien = o => o && o.filas.every(f => f.v != null && isFinite(f.v)) && Math.max(...o.filas.map(f => f.v)) > 0 &&
  (o.r ? o.filas[0].v < o.filas[2].v && o.filas[1].v >= o.filas[0].v && o.filas[1].v <= o.filas[2].v : Math.min(...o.filas.map(f => f.v)) >= 0);
function pintarPies() {
  document.querySelectorAll(".pb-dato[data-clave] .pb-pie").forEach(el => {
    const id = el.closest(".pb-dato").dataset.clave, r = RANGO_DEST[id];
    let o = null;
    try { o = PIE_DEST[id] ? PIE_DEST[id]() : r ? pieRango(id) : null; } catch (_) { o = null; }
    const bien = pieBien(o), tipo = !bien ? "" : o.t ? "tendencia" : o.r ? "rango" : o.b ? "barras" : "partes";
    el.className = "pb-pie" + (tipo && ` pb-pie--${tipo}`);
    if (bien) { el.innerHTML = pieHTML(o); return; }
    if (APOYO_DEST[id]) { if (IDIOMA === "en") EN.cubierto("APOYO_DEST", [id]); el.textContent = APOYO_DEST[id](); return; }
    if (id === "f-petroleo") {
      const fp = NOMBRES[prov] && T.hidrocarburos_provincias.find(x => x.codigo_indec === prov);
      el.textContent = TXD.petroleo(fp);
      return;
    }
    if (!r) return;
    const [, k, f] = r, [u, ini] = TXD.rango[id], filas = filasDe(r);
    const lo = filas[0], hi = filas[filas.length - 1], fp = filas.find(x => x.codigo_indec === prov);
    el.textContent = TXD.rango_frase(ini, u, f, k, lo, hi, fp);
  });
}
if (document.querySelector(".pb-dato .pb-pie")) {
  document.querySelectorAll(".pb-dato[data-clave]").forEach(a => {
    a.querySelector(".pb-dato__fecha").textContent = FECHA_DEST[a.dataset.clave]();
    const ctx = a.querySelector(".pb-dato__ctx"), corto = TXD.ctx[a.dataset.clave];
    if (corto) ctx.textContent = corto();
    ctx.innerHTML = ctx.innerHTML.replace(TXD.record, '<span class="pb-ok">$&</span>');
  });
  pintarPies(); alCambiarProv.push(pintarPies);
}
// El carrusel de los datos destacados (pedido del autor, 6 de noviembre de 2026; retoma los botones de "Datos rápidos", sacado en la etapa 39). Doce datos
// en tres páginas de cuatro, y en el celular de a uno (28 de diciembre de 2026, portada opción B): cuántos entran lo dice portada-b.css, y acá se
// cuentan. Se pasa a mano y nunca solo. Los datos están en una fila que se desliza, también con el dedo. Solo los datos a la vista reciben el foco y los
// leen los lectores de pantalla. El movimiento dura 280 ms, y no hay movimiento con movimiento reducido
(() => {
  const caja = document.getElementById("dest-carrusel"); if (!caja) return;
  const pista = document.getElementById("destacados"), datos = [...pista.querySelectorAll(".pb-dato")], puntos = document.getElementById("dest-puntos");
  const estado = document.getElementById("dest-estado"), cuenta = document.getElementById("dest-cuenta");
  let actual = 0, moviendo = false, reubicando = 0;
  // los datos que entran a la vista: los que empiezan antes de que termine la fila (en el celular el segundo asoma, y da uno)
  const porVez = () => Math.max(1, datos.filter(d => d.offsetLeft - datos[0].offsetLeft < pista.clientWidth * .8).length);
  const tandas = () => Math.ceil(datos.length / porVez());
  const posicion = i => Math.min(datos[i].offsetLeft - datos[0].offsetLeft, pista.scrollWidth - pista.clientWidth);
  const rotulo = i => TXD.rotulo(i, porVez(), datos.length);
  const marcar = (i, avisar) => {
    const n = porVez(); actual = i;
    [...puntos.children].forEach((b, t) => b.setAttribute("aria-current", String(t === Math.floor(i / n))));
    datos.forEach((d, k) => { const ve = k >= i && k < i + n; d.tabIndex = ve ? 0 : -1; if (ve) d.removeAttribute("aria-hidden"); else d.setAttribute("aria-hidden", "true"); });
    // si el foco estaba en un dato que dejó de verse, pasa al primero de los nuevos
    if (document.activeElement?.closest?.(".pb-dato")?.getAttribute("aria-hidden")) datos[i].focus({preventScroll: true});
    cuenta.textContent = TXD.cuenta(Math.floor(i / n), tandas());
    if (avisar) estado.textContent = `${rotulo(i)}: ${datos.slice(i, i + n).map(d => d.querySelector(".pb-dato__preg").textContent).join(" ")}`;
  };
  const ir = n => {
    const i = n < 0 ? (tandas() - 1) * porVez() : n >= datos.length ? 0 : n, x = posicion(i), x0 = pista.scrollLeft;
    marcar(i, true);
    if (REDUCIR || document.hidden || x === x0) { pista.scrollLeft = x; return; }
    moviendo = true; pista.style.scrollSnapType = "none";
    const t0 = performance.now(), paso = t => {
      const p = Math.min(1, Math.max(0, (t - t0) / 280));
      pista.scrollLeft = x0 + (x - x0) * (1 - (1 - p) ** 3);
      if (p < 1) requestAnimationFrame(paso); else { pista.style.scrollSnapType = ""; moviendo = false; }
    };
    requestAnimationFrame(paso);
  };
  // los redondeles, uno por tanda: cambian si cambia cuántos datos se ven por vez
  const armarPuntos = () => {
    puntos.innerHTML = Array.from({length: tandas()}, (_, t) => `<button type="button" class="pb-punto dest-punto" aria-label="${rotulo(t * porVez())}"></button>`).join("");
    [...puntos.children].forEach((b, t) => b.addEventListener("click", () => ir(t * porVez())));
  };
  caja.querySelector(".dest-ant").addEventListener("click", () => ir(actual - porVez()));
  caja.querySelector(".dest-sig").addEventListener("click", () => ir(actual + porVez()));
  caja.addEventListener("keydown", ev => { if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") { ev.preventDefault(); ir(actual + (ev.key === "ArrowRight" ? porVez() : -porVez())); } });
  // deslizando con el dedo: los datos a la vista mandan
  pista.addEventListener("scroll", () => {
    if (moviendo || reubicando) return;
    // la tanda que empieza más cerca de donde quedó la fila
    const n = porVez(), lejos = t => Math.abs(posicion(t * n) - pista.scrollLeft);
    const i = n * Array.from({length: tandas()}, (_, t) => t).reduce((a, b) => lejos(b) < lejos(a) ? b : a);
    if (i !== actual) marcar(i, true);
  }, {passive: true});
  // si cambia el ancho, sigue en los mismos datos, y el movimiento que eso provoca no cuenta como deslizar. Solo el ancho: el alto cambia con la barra de
  // direcciones del celular y no tiene que mover nada
  let anchoPista = pista.clientWidth, vez = porVez();
  const reubicar = () => {
    pista.scrollLeft = posicion(actual); reubicando++;
    requestAnimationFrame(() => requestAnimationFrame(() => { reubicando--; }));
  };
  // si cambian los datos que entran a la vista, cambian los redondeles y la tanda arranca en un múltiplo de los nuevos
  new ResizeObserver(() => {
    if (moviendo || pista.clientWidth === anchoPista) return;
    anchoPista = pista.clientWidth;
    const n = porVez();
    if (n !== vez) { vez = n; armarPuntos(); marcar(Math.floor(actual / n) * n, false); }
    reubicar();
  }).observe(pista);
  armarPuntos();
  marcar(0, false);
})();

/* Sobre nosotros: cifras contadas en el propio sitio */
const NFICHAS = SITIO.fichas.filter(f => !f[5]).length;
const nosCifras = document.getElementById("nos-cifras");
if (nosCifras) {
  const temas = SITIO.secciones.filter(s => !s[4] && s[0] !== "articulos" && s[0] !== "datos-destacados").length;
  nosCifras.innerHTML = [[NFICHAS, tr("fichas con su tabla")], [24, tr("jurisdicciones")],
    [temas, tr("secciones temáticas")], [SITIO.articulos.length, tr("artículos")]].map(([n, t]) => `<div class="nos-cifra"><b>${n}</b><span>${t}</span></div>`).join("");
}

/* F8 (plan de mejora, 1 de noviembre de 2026): actualizar un monto por la inflación del país o de una región. El índice de cada región se arma
   encadenando sus variaciones mensuales desde diciembre de 2016 (= 100), como el del país. Lo que se escribe no se guarda ni se envía */
function calcInflacion(el) {
  const L = TXP.economia, filas = T.inflacion_mensual, REGS = L.ciRegs;
  const idx = {pais: filas.map(r => r.indice)};
  REGS.slice(1).forEach(([k]) => { let v = 100; idx[k] = filas.map((r, i) => i === 0 ? 100 : (v *= 1 + (r[`mensual_${k}`] || 0) / 100)); });
  const mesTx = L.mesTx, ult = filas.length - 1;
  // como lienzo(): sin la silueta de "cargando" y sin el resaltado del gráfico anterior
  el.removeAttribute("aria-busy"); el.resaltar = null;
  el.innerHTML = `<div class="calc calc-inflacion"><label class="selector-ficha"><span>${L.ciMonto}</span><input type="number" min="0" step="1000" ` +
    `inputmode="numeric" class="ci-monto" value="100000"></label><label class="selector-ficha"><span>${L.ciMes}</span><select class="ci-mes">` +
    filas.slice(0, ult).map((r, i) => `<option value="${i}">${mesTx(r.periodo)}</option>`).reverse().join("") + `</select></label>` +
    `<label class="selector-ficha"><span>${L.ciEn}</span><select class="ci-reg">${REGS.map(([k, n]) => `<option value="${k}">${n}</option>`).join("")}</select></label>` +
    `<p class="calc-res" aria-live="polite"></p></div>`;
  const m = el.querySelector(".ci-monto"), mes = el.querySelector(".ci-mes"), reg = el.querySelector(".ci-reg"), res = el.querySelector(".calc-res");
  mes.value = String(Math.max(0, ult - 60));
  reg.value = (REG_IPC[prov] || ["pais"])[0];
  const calcular = () => {
    const k = reg.value, i = +mes.value, v = +m.value, x = idx[k][ult] / idx[k][i], n = REGS.find(r => r[0] === k)[1];
    res.innerHTML = !(v > 0) ? L.ciVacio : L.ciRes(v, x, n, k, filas[i].periodo, filas[ult].periodo);
  };
  el.querySelector(".calc").addEventListener("input", calcular);
  el.querySelector(".calc").addEventListener("change", calcular);
  calcular();
}

/* F10 (plan de mejora, 1 de noviembre de 2026): tu inflación personal. Para la región elegida, un campo por rubro con el porcentaje del gasto, que
   arranca con el peso efectivo del INDEC al empezar los doce meses (así da la inflación oficial). La inflación personal es el promedio de la variación
   de cada rubro, pesado por lo que escribe la persona. Lo que se escribe no se guarda ni se envía */
// IPC con más detalle (fuentes nuevas aprobadas por el autor el 14 de noviembre de 2026): los grupos y las clases de una región en los doce
// meses hasta el último mes. El INDEC no publica este nivel para el país entero, por eso se elige la región
function ipcDetalle(a) {
  const el = G("inflacion-rubros"), r = MED["ipc-reg"], ED = EIP.detalle, n = $("ipd-sel").selectedOptions[0].textContent, gen = ED.general[r], L = TXP.economia;
  // dos aperturas el INDEC las publica solo en el Gran Buenos Aires
  const data = T.inflacion_detalle.filter(d => d["interanual_" + r] != null).map(d => ({codigo_indec: "d" + d.codigo, territorio: L.rubro(d.rubro), corto: L.rubro(d.rubro), ia: d["interanual_" + r], m: d["mensual_" + r],
    desc: L.rubro(d.descripcion_indec)}));
  const ord = [...data].sort((x, y) => y.ia - x.ia), max = ord[0], min = ord[ord.length - 1];
  $t("inflacion-rubros").textContent = L.ipdTexto(r, n, max, min, gen, ED);
  refrescarTabla("f-inflacion-rubros");
  barrasH(el, {anim: a, data, k: "ia", vf: pct, af: v => n0(v) + "%", ref: gen, refLab: L.nivelRef(pct(gen)), paisLab: L.nivelGeneral,
    l: 190, lAngosto: 150, corto: d => d.corto, tip: d => L.ipdTip(d, ED)});
}
function calcInflacionPersonal(el) {
  const L = TXP.economia, filas = T.inflacion_personal, REGS = L.cpRegs;
  el.removeAttribute("aria-busy"); el.resaltar = null;
  el.innerHTML = `<div class="calc calc-inflacion"><label class="selector-ficha"><span>${L.cpRegion}</span><select class="cp-reg">` +
    REGS.map(([k, n]) => `<option value="${k}">${n}</option>`).join("") + `</select></label><fieldset class="calc-personas"><legend>${L.cpLeyenda}` +
    `</legend><div class="cp-rubros"></div><button type="button" class="boton chico cp-volver">${L.cpVolver}</button></fieldset>` +
    `<p class="calc-res" aria-live="polite"></p></div>`;
  const reg = el.querySelector(".cp-reg"), caja = el.querySelector(".cp-rubros"), res = el.querySelector(".calc-res");
  reg.value = (REG_IPC[prov] || ["gba"])[0];
  const deReg = () => filas.filter(r => r.region === reg.value);
  const llenar = () => {
    caja.innerHTML = deReg().map(r => `<label class="selector-ficha"><span>${L.rubro(r.rubro)}</span><input type="number" min="0" max="100" step="0.1" ` +
      `inputmode="decimal" data-d="${r.division}" value="${n1(r.peso_efectivo).replace(",", ".")}"></label>`).join("");
  };
  const calcular = () => {
    const var12 = Object.fromEntries(deReg().map(r => [r.division, r.variacion_12m])), n = REGS.find(x => x[0] === reg.value)[1];
    const pesos = [...caja.querySelectorAll("input")].map(i => [i.dataset.d, Math.max(0, +i.value || 0)]), tot = pesos.reduce((s, [, w]) => s + w, 0);
    const ofi = deReg().reduce((s, r) => s + r.peso_efectivo * r.variacion_12m, 0) / 100;
    if (!(tot > 0)) { res.textContent = L.cpVacio; return; }
    const tu = pesos.reduce((s, [d, w]) => s + w * var12[d], 0) / tot;
    res.innerHTML = L.cpRes(tu, n, ofi, tot);
  };
  reg.addEventListener("change", () => { llenar(); calcular(); });
  el.querySelector(".cp-volver").addEventListener("click", () => { llenar(); calcular(); caja.querySelector("input").focus(); });
  caja.addEventListener("input", calcular);
  llenar(); calcular();
}

/* Usar los datos (F2): un ejemplo de cita con el año y el día de hoy y la dirección de este sitio */
// los textos que arma el código en esta página (en inglés, scripts/en/partes/usar-datos.js, con las mismas claves)
const USAR_TX = textosDe("usar-datos", {
  cita: (hoy, sitio) => `Datina (${hoy.getFullYear()}). ¿Dónde se gana más en un empleo privado registrado? Con datos del Observatorio de Empleo y ` +
    `Dinámica Empresarial (OEDE), Secretaría de Trabajo, Ministerio de Capital Humano. ${sitio}/trabajo#f-salarios. Consultado el ${hoy.getDate()} de ` +
    `${MESES[hoy.getMonth()]} de ${hoy.getFullYear()}.`,
  // a, m y d: el año, el mes (de 1 a 12) y el día de un informe. otroAnio: si no es de este año
  fecha: (a, m, d, otroAnio) => `${["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"][new Date(a, m - 1, d).getDay()]} ${d} de ${MESES[m - 1]}${otroAnio ? ` de ${a}` : ""}`,
  informe: t => t,
  pregunta: (id, t) => t,
  vacio: hasta => `La lista de Datina llega hasta el ${fechaLarga(hasta)}. Las fechas siguientes están en el calendario de difusión del INDEC.`,
  verTodas: n => `Ver las ${n} fechas`,
});
const citaEj = document.getElementById("cita-ejemplo");
if (citaEj) citaEj.textContent = USAR_TX.cita(new Date(), location.origin);

/* Calendario de próximos datos (F5 del plan de mejora): los informes del INDEC que alimentan fichas, desde hoy, cada uno con la pregunta de su
   ficha. La lista sale de la última actualización: si ya pasaron todas sus fechas, dice hasta cuándo llega. Se ven las diez primeras y "Ver las
   N fechas" muestra el resto */
const calDatos = document.getElementById("cal-datos");
if (calDatos) {
  const hoy = new Date();
  const hoyS = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
  const titulo = Object.fromEntries(SITIO.fichas.map(f => [f[0], f[2]])), prox = (T.calendario_indec || []).filter(c => c.fecha >= hoyS);
  calDatos.innerHTML = prox.length ? prox.map(c => {
    const [a, m, d] = c.fecha.split("-").map(Number), p = paginaDe(c.ficha);
    return `<li><span class="cal-fecha">${USAR_TX.fecha(a, m, d, a !== hoy.getFullYear())}</span>` +
      `<span class="cal-inf">${esc(USAR_TX.informe(c.informe))}</span>` + (p && titulo[c.ficha] ? `<a href="${urlPagina(p, "#" + c.ficha)}">${esc(USAR_TX.pregunta(c.ficha, titulo[c.ficha]))}</a>` : "") + "</li>";
  }).join("") : `<li class="cal-vacio">${USAR_TX.vacio(R.calendario_indec ? R.calendario_indec.hasta : hoyS)}</li>`;
  if (prox.length > 10) {
    const resto = [...calDatos.children].slice(10), vm = document.createElement("button");
    resto.forEach(li => li.hidden = true);
    vm.type = "button"; vm.className = "enlace ver-mas"; vm.textContent = USAR_TX.verTodas(prox.length);
    vm.addEventListener("click", () => { resto.forEach(li => li.hidden = false); vm.hidden = true; resto[0].querySelector("a")?.focus(); });
    calDatos.after(vm);
  }
}

/* F6 (plan de mejora): datos breves en Artículos. Cada uno es una ficha de otra página resumida: su pregunta, su descripción, su cifra destacada
   (CLAVE), un gráfico chico dibujado con el mismo ayudante y la misma tabla que la ficha, y su texto (TX). Se dibujan al llegar a la pantalla.
   Temas distintos, sin suicidio, muertes violentas ni Instituciones políticas */
// los textos de los datos breves (en inglés, scripts/en/partes/articulos.js). ficha: la pregunta y la descripción de cada ficha, del índice del sitio
const BREVES_TX = textosDe("breves", {
  ficha: f => [f[2], f[7]],
  argentina: "Argentina", ocde: "OCDE", turistas: "Turistas", autos: "Autos", motos: "Motos", carne: "Carne vacuna", carneCorta: "Vacuna", pollo: "Pollo", cerdo: "Cerdo",
  otroPais: "Nacidos en otro país", otroPaisCorto: "Otro país", limitrofes: "Nacidos en países limítrofes", limitrofesCorto: "Limítrofes",
  total: "Total", residentes: "Residentes", noResidentes: "No residentes",
  millones: v => n2(v / 1e6) + " M", millonesEje: M, miles: v => n0(v / 1e3) + " mil",
  ver: "Ver la ficha completa", falla: "No se pudo dibujar el gráfico.",
});
const brevesLista = document.getElementById("breves-lista");
if (brevesLista) {
  const BREVES = [
    {id: "f-nacimientos", t: "nacimientos", dib: (el, a) => lineas(el, {anim: a, h: 220, data: T.nacimientos, x: "anio", y0: 40, ref: 100, refLab: `${T.nacimientos[0].anio} = 100`,
      yf: v => v, vf: n0, series: [{k: "idx_argentina", lab: BREVES_TX.argentina, c: NAR, w: 3}, {k: "idx_ocde", lab: BREVES_TX.ocde, c: css("--ocde"), w: 2.6}]})},
    {id: "f-receptivo", t: "receptivo", dib: (el, a) => lineas(el, {anim: a, h: 220, data: T.turistas_no_residentes_anual, x: "anio", y0: 0, vf: BREVES_TX.millones,
      yf: BREVES_TX.millonesEje, series: [{k: "turistas", lab: BREVES_TX.turistas, c: NAR, w: 3}]})},
    {id: "f-patentes", t: "patentes", dib: (el, a) => lineas(el, {anim: a, h: 220, data: T.patentamientos_anual, x: "anio", y0: 0, vf: BREVES_TX.miles,
      yf: BREVES_TX.miles, series: [{k: "autos", lab: BREVES_TX.autos, c: NAR, w: 3}, {k: "motos", lab: BREVES_TX.motos, c: FRI, w: 2.4}]})},
    {id: "f-carne", t: "carne", dib: (el, a) => lineas(el, {anim: a, h: 220, data: T.consumo_carnes, x: "anio", y0: 0, vf: v => n1(v) + " kg", yf: v => v + " kg",
      series: [{k: "vacuna_kg", lab: BREVES_TX.carne, corto: BREVES_TX.carneCorta, c: NAR, w: 3}, {k: "aviar_kg", lab: BREVES_TX.pollo, c: FRI, ct: "--sol-texto", w: 2.4},
        {k: "porcina_kg", lab: BREVES_TX.cerdo, c: css("--muted"), w: 2.4}]})},
    {id: "f-migracion-historia", t: "migracion-historia", dib: (el, a) => lineas(el, {anim: a, h: 220, data: T.migracion_censos, x: "anio", y0: 0, vf: pct,
      yf: v => n0(v) + "%", series: [{k: "nacidos_otro_pais_pct", lab: BREVES_TX.otroPais, corto: BREVES_TX.otroPaisCorto, c: NAR},
        {k: "limitrofes_pct", lab: BREVES_TX.limitrofes, corto: BREVES_TX.limitrofesCorto, c: FRI}]})},
    {id: "f-visitas", t: "visitas", dib: (el, a) => lineas(el, {anim: a, h: 220, data: T.visitas_parques_nacionales, x: "anio", y0: 0, vf: BREVES_TX.millones,
      yf: BREVES_TX.millonesEje, series: [{k: "total", lab: BREVES_TX.total, c: css("--ink"), w: 2.6}, {k: "residentes", lab: BREVES_TX.residentes, c: NAR, w: 2.4},
        {k: "no_residentes", lab: BREVES_TX.noResidentes, c: FRI, w: 2.4}]})},
  ];
  const FI = Object.fromEntries(SITIO.fichas.map(f => [f[0], f]));
  const vale = b => FI[b.id] && paginaDe(b.id) && typeof TX[b.t] === "string";
  const lista = BREVES.filter(vale);
  brevesLista.innerHTML = lista.map(b => {
    const [pregunta, sub] = BREVES_TX.ficha(FI[b.id]), c = CLAVE[b.id], dir = urlPagina(paginaDe(b.id), "#" + b.id);
    return `<div class="breve"><h3><a href="${dir}">${esc(pregunta)}</a></h3>` + (sub ? `<p class="breve-sub">${esc(sub)}</p>` : "") +
      (c ? `<p class="clave"><span class="num">${c[0]}</span><span class="txt">${c[2] || c[1]}</span></p>` : "") +
      `<div class="breve-graf" data-b="${b.id}" aria-busy="true"></div><p class="breve-texto">${TX[b.t]}</p>` +
      `<a class="enlace" href="${dir}">${BREVES_TX.ver}</a></div>`;
  }).join("");
  const dibujarBreve = el => { const b = lista.find(x => x.id === el.dataset.b); try { b.dib(el, !REDUCIR); } catch (e) { sinDatos(el, BREVES_TX.falla); } };
  const grafs = [...brevesLista.querySelectorAll(".breve-graf")];
  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { obs.unobserve(e.target); dibujarBreve(e.target); } }), {rootMargin: "200px"});
    grafs.forEach(el => obs.observe(el));
  } else grafs.forEach(dibujarBreve);
}

/* F16 (plan de mejora): "¿Cuánto creés que es?", en Curiosidades. Cada dato sale de las mismas cifras del resumen que usa la cifra destacada
   de su ficha. La barra arranca en el medio de su rango (los rangos no son datos: solo los límites de la barra). Sin suicidio ni muertes violentas */
// los textos del juego (en inglés, scripts/en/partes/curiosidades.js)
const JUEGO_TX = textosDe("juego", {
  puntos: x => `${n1(x)} ${Math.abs(x) === 1 ? "punto" : "puntos"}`,
  anios: x => `${n1(x)} años`,
  kilos: x => `${n1(x)} kg`,
  glaciares: x => `${n0(x)} glaciares`,
  preguntas: {"f-censo": "¿Qué parte de los hogares tiene desagüe a red cloacal?", "f-esperanza": "¿Cuántos años se espera que viva, en promedio, una persona que nace en la Argentina?",
    "f-carne": "¿Cuántos kilos de carne vacuna se comen por habitante en un año?", "f-desocupacion": "¿Qué parte de quienes trabajan o buscan trabajo está desocupada?",
    "f-glaciares": "¿Cuántos glaciares hay inventariados en la Argentina?"},
  datos: {"f-censo": v => `${pct(v)} de los hogares, en el Censo 2022`, "f-esperanza": v => `${n1(v)} años, con las tablas de mortalidad de ${nv.ev_anio}`,
    "f-carne": v => `${n1(v)} kg por habitante en ${cu.carne_anio}`, "f-desocupacion": v => `${pct(v)}, en promedio, en ${DSO.trimestres}, en los 31 aglomerados urbanos`,
    "f-glaciares": v => `${n0(v)} glaciares, en ${cu.gl_n} provincias`},
  ver: "Ver el dato",
  respuesta: (dato, tuya, dif) => `El dato: <b>${dato}</b>. Tu respuesta: ${tuya}, ${dif}`,
  justo: "justo en el dato.",
  dif: (d, mas) => `${d} ${mas ? "más" : "menos"}.`,
  ficha: "Ver la ficha",
});
const juegoLista = document.getElementById("juego-lista");
if (juegoLista) {
  const L = JUEGO_TX;
  const JUEGO = [
    {id: "f-censo", v: nv.censo.cloaca, min: 0, max: 100, paso: 1, f: pct, d: L.puntos},
    {id: "f-esperanza", v: nv.ev_pais, min: 60, max: 90, paso: 0.5, f: L.anios, d: L.anios},
    {id: "f-carne", v: cu.carne_v, min: 0, max: 120, paso: 1, f: L.kilos, d: L.kilos},
    {id: "f-desocupacion", v: DSO.pais, min: 0, max: 30, paso: 0.5, f: pct, d: L.puntos},
    {id: "f-glaciares", v: cu.gl_total, min: 0, max: 30000, paso: 500, f: n0, d: L.glaciares},
  ].filter(j => j.v != null && paginaDe(j.id));
  juegoLista.innerHTML = JUEGO.map((j, i) => {
    const ini = j.min + Math.round((j.max - j.min) / 2 / j.paso) * j.paso;
    return `<div class="juego-item"><label class="juego-q" for="jg-${i}">${i + 1}. ${L.preguntas[j.id]}</label>` +
      `<div class="juego-barra"><input type="range" id="jg-${i}" min="${j.min}" max="${j.max}" step="${j.paso}" value="${ini}">` +
      `<output for="jg-${i}" class="juego-tu">${j.f(ini)}</output></div>` +
      `<button type="button" class="boton chico juego-ver" data-i="${i}">${L.ver}</button><p class="juego-res" aria-live="polite"></p></div>`;
  }).join("");
  juegoLista.querySelectorAll(".juego-item").forEach((it, i) => {
    const j = JUEGO[i], barra = it.querySelector("input"), tu = it.querySelector("output"), res = it.querySelector(".juego-res");
    const responder = () => {
      const g = +barra.value, dif = Math.abs(g - j.v);
      res.innerHTML = L.respuesta(L.datos[j.id](j.v), j.f(g), dif < j.paso / 2 ? L.justo : L.dif(j.d(dif), g > j.v)) +
        ` <a href="${urlPagina(paginaDe(j.id), "#" + j.id)}">${L.ficha}</a>`;
    };
    barra.addEventListener("input", () => { tu.textContent = j.f(+barra.value); if (res.textContent) responder(); });
    it.querySelector(".juego-ver").addEventListener("click", responder);
  });
}

/* Búsquedas de Google (pedido del autor del 2 de noviembre de 2026): las búsquedas que más crecen en la Argentina, de /api/tendencias (la
   función de functions/ que lee el RSS de Google Trends), como una línea de tiempo de la más reciente a la más vieja. Se vuelven a pedir cada
   diez minutos mientras la página está a la vista. Lo que llega de Google se escribe escapado (esc). En la computadora, con el servidor de
   prueba, la función no existe: no se pide y el bloque lo dice */
// sus textos (en inglés, scripts/en/partes/curiosidades.js). La hora y el día son los de la Argentina en los dos idiomas. Los títulos de las
// búsquedas y de las noticias llegan de Google en castellano y quedan así: "lengua" lo marca en la página en inglés
const TEND_TX = textosDe("tendencias", {
  hora: () => new Intl.DateTimeFormat("es-AR", {timeZone: "America/Argentina/Buenos_Aires", hour: "2-digit", minute: "2-digit", hour12: false}),
  dia: () => new Intl.DateTimeFormat("es-AR", {timeZone: "America/Argentina/Buenos_Aires", day: "numeric", month: "long"}),
  lengua: "",
  trafico: n => `Más de ${n0(n)} búsquedas`,
  ninguna: "Google no publicó búsquedas en este momento. Probá de nuevo en unos minutos.",
  estado: (n, titulo, trafico) => `${n} búsquedas en aumento. La de más tráfico: ${titulo}${trafico ? `, ${trafico.toLowerCase()}` : ""}. `,
  respaldo: hora => `Google no respondió recién: son las búsquedas que se leyeron a las ${hora}.`,
  actualizado: hora => `Actualizado a las ${hora}.`,
  error: "No se pudieron cargar las búsquedas de Google. Probá de nuevo en unos minutos.",
  local: "Las búsquedas en tiempo real se ven en el sitio publicado, datina.com.ar: en esta computadora no hay conexión con Google Trends.",
});
const tendLinea = document.getElementById("tend-linea");
if (tendLinea) {
  const L = TEND_TX, lengua = L.lengua ? ` lang="${L.lengua}"` : "";
  const tendEstado = document.getElementById("tend-estado");
  const local = location.protocol === "file:" || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const hora = L.hora(), dia = L.dia();
  const hoy = () => dia.format(new Date());
  // "200+" pasa a "más de 200 búsquedas", con el punto de miles de Datina
  const trafico = i => i.trafico_n ? L.trafico(i.trafico_n) : "";
  const pintar = j => {
    const it = j.items || [];
    if (!it.length) { tendEstado.textContent = L.ninguna; tendLinea.innerHTML = ""; return; }
    const max = it.reduce((a, b) => b.trafico_n > a.trafico_n ? b : a);
    tendEstado.textContent = L.estado(it.length, it.length > 1 ? max.titulo : it[0].titulo, trafico(max)) +
      (j.respaldo ? L.respaldo(hora.format(new Date(j.leido))) : L.actualizado(hora.format(new Date(j.leido || Date.now()))));
    tendLinea.innerHTML = it.map(i => {
      const f = new Date(i.fecha), otroDia = dia.format(f) !== hoy();
      return `<li class="tend-item${i === max ? " fuerte" : ""}"><time class="tend-hora" datetime="${esc(i.fecha)}">${hora.format(f)}${otroDia ? `<br>${esc(dia.format(f))}` : ""}</time>` +
        `<div class="tend-cuerpo"><p class="tend-q"${lengua}>${esc(i.titulo)}</p>` + (i.trafico_n ? `<p class="tend-trafico">${trafico(i)}</p>` : "") +
        (i.noticias?.length ? `<ul class="tend-noticias">${i.noticias.slice(0, 2).map(n => `<li><a href="${esc(n.url)}"${lengua} target="_blank" rel="noopener noreferrer">` +
          `${esc(n.titulo)}</a> <span>${esc(n.fuente)}</span></li>`).join("")}</ul>` : "") + `</div></li>`;
    }).join("");
  };
  const pedir = () => fetch("/api/tendencias").then(r => r.ok ? r.json() : Promise.reject(r.status)).then(pintar)
    .catch(() => { if (!tendLinea.children.length) tendEstado.textContent = L.error; });
  if (local) tendEstado.textContent = L.local;
  else {
    pedir();
    setInterval(() => { if (document.visibilityState === "visible") pedir(); }, 600000);
  }
}

/* recuadro de estado de la portada */
const estado = document.getElementById("estado");
if (estado) estado.innerHTML = (IDIOMA === "en" ? EN.f.estado(NFICHAS, SITIO.articulos.length) : [`${NFICHAS} fichas`, "24 jurisdicciones", `${SITIO.articulos.length} artículos`])
  .map(t => `<span>${t}</span>`).join(" ");

// el botón del idioma (docs/roadmap/INGLES.md): lleva a la misma página en el otro idioma, con la ficha (#) y lo elegido (?prov=) de esta
document.querySelectorAll("a.idioma-btn").forEach(a => {
  const base = a.getAttribute("href").split(/[?#]/)[0], poner = () => { a.href = base + location.search + location.hash; };
  ["pointerdown", "focus", "click"].forEach(ev => a.addEventListener(ev, poner));
});
/* Enlaces a fichas que viven en otra página (perfil provincial, preguntas, cruces): llevan a esa página */
document.querySelectorAll('a[href^="#"]').forEach(a => { const u = destinoDe(a.getAttribute("href")); if (!u) return; a.href = u; if (RAIZ && u.startsWith(RAIZ)) a.hreflang = "es"; });
document.addEventListener("click", ev => {
  const a = ev.target.closest?.('a[href^="#"]');
  const u = a && destinoDe(a.getAttribute("href"));
  if (u && !ev.ctrlKey && !ev.metaKey && !ev.shiftKey) { ev.preventDefault(); location.href = u; }
});
/* "Saltar al contenido" (Fase 2, paso 6): el foco va al título de la página, que se anuncia, y la parada siguiente de Tab es lo que sigue.
   Sin JavaScript lleva a #contenido. En la 404, que tiene <base href="/">, el enlace solo habría llevado a la portada */
document.querySelector(".saltar")?.addEventListener("click", ev => {
  const destino = document.querySelector("h1") || document.getElementById("contenido");
  if (!destino) return;
  ev.preventDefault();
  if (destino.tagName === "H1") destino.setAttribute("tabindex", "-1");
  destino.focus();
});

/* portada: una tarjeta por sección */
// ícono de cada página (secciones, tu provincia y artículos): lo pone el constructor, que también lo usa en el final de página
const SEC_ICONO = /*SEC_ICONO*/{};
// en la tarjeta va la pregunta corta de la sección, si tiene una (data-corta en la plantilla)
// sin la tarjeta de Artículos, que tienen su bloque más arriba. Con las 14 secciones (Petróleo y gas volvió a tener su página en la
// etapa 22) ninguna fila queda con una sola tarjeta, en ningún ancho: por eso "Tu provincia", que se sumó cuando eran 13 para llegar a
// 14, ya no va en la grilla (se llega por el primer destacado, "Elegí tu provincia" y el menú)
/* Los temas de la portada (etapa 36, pedido del autor: "Explorá la Argentina por tema", "no mostrar 19 botones idénticos"). Desde la etapa 39
   los escribe el constructor (no saltan al llegar el código). Lo que sigue es la historia del diseño: cuatro grupos,
   cada uno en un panel con sus secciones una debajo de otra (ícono, nombre y pregunta corta). Una categoría lleva a su página de entrada y
   debajo nombra a las demás (Población: Migraciones y Turismo). Los grupos salen de GRUPOS en el constructor (SITIO.grupos). Curiosidades,
   aparte, ocupa el ancho entero. Reemplaza a la grilla de tarjetas iguales con "Ver todas las secciones". Desde el 10 de octubre de 2026
   (pedido del autor: "demasiado espacio en blanco") los grupos son columnas sin panel, con su nombre sobre una línea, y Curiosidades va
   debajo de Estado y sociedad, la columna más corta, como en el pie */
// las tarjetas de las herramientas de la portada las escribe el constructor desde la Fase 2 (paso 2, 23 de octubre de 2026): desde la
// etapa 6 del plan de mejora, Consultas con IA y las del menú Herramientas (Cruces y el Catálogo)

/* La respuesta primero (idea de USAFacts): las cifras clave de la sección arriba, antes de la explicación.
   Salen de EN_CIFRAS (ver arriba) y del perfil provincial (INDP), así que no hay cifras nuevas escritas a mano y el suicidio queda afuera.
   Con una provincia elegida, sus indicadores reemplazan a la cifra del país de la misma ficha. Siempre cinco tarjetas (etapa 15). */
const pintarCifras = () => {
  const sec = document.getElementById(PAGINA), intro = sec?.querySelector(".tema-intro"), orden = EN_CIFRAS[PAGINA];
  if (IDIOMA === "en" && orden) EN.cubierto("EXTRA", orden.filter(k => k.startsWith("x-") && EXTRA[k]));
  if (sec && intro && orden && !sec.classList.contains("herramienta")) {
    sec.querySelector(".en-cifras")?.remove();
    const ids = new Set([...sec.querySelectorAll("article.ficha")].map(f => f.id)), conProv = new Set(), tarjetas = [];
    const indp = INDP.filter(c => ids.has(c.id));
    if (prov && NOMBRES[prov]) indp.forEach(c => {
      const fila = ids.has(c.id) && c.d.find(d => d.codigo_indec === prov); if (!fila) return;
      if (IDIOMA === "en" && !c.en) enFalta(`INDP ${c.id}|${c.k}`);
      conProv.add(c.id);
      const orden = [...c.d].sort((a, b) => b[c.k] - a[c.k]).findIndex(d => d.codigo_indec === prov) + 1;
      // sin bandera (etapa 30): la de la provincia elegida ya está en la barra, y el nombre distingue sus tarjetas de las del país
      tarjetas.push(`<a class="tarjeta cifra prov" href="#${c.id}" data-k="p:${INDP.indexOf(c)}"><span class="c-lab">${IDIOMA === "en" ? EN.nom(NOMBRES[prov]) : NOMBRES[prov]}</span><span class="c-num">${c.f(fila[c.k])}</span>` +
        `<span class="c-txt">${c.lab}: ${c.det}.${c.pais == null ? "" : ` ${tr("País")}: ${c.f(c.pais)}.`} ${puestoTxt(orden, c.d.length)}.</span>` +
        (notaDist(c, prov) ? `<span class="c-aclara">${notaDist(c, prov)}</span>` : "") + `</a>`);
    });
    // las cifras del país: una cifra destacada (CLAVE) se saca si su ficha ya muestra la de la provincia, y una de EXTRA solo si es la versión del país
    const pais = orden.map(k => k.startsWith("x-") ? EXTRA[k] && {k, id: EXTRA[k][0], n: EXTRA[k][1], t: EXTRA[k][2], prov: EXTRA[k][3]} : CLAVE[k] && {k, id: k, n: CLAVE[k][0], t: CLAVE[k][1], prov: true})
      .filter(c => c && ids.has(c.id) && !(c.prov && conProv.has(c.id)));
    const lugar = conProv.size ? 5 - tarjetas.length : indp.length ? 4 : 5;
    const marca = conProv.size ? `<span class="c-lab">${tr("Todo el país")}</span>` : "";
    pais.slice(0, Math.max(0, lugar)).forEach(c => tarjetas.push(`<a class="tarjeta cifra" href="#${c.id}" data-k="${c.k}">${marca}<span class="c-num">${c.n}</span><span class="c-txt">${c.t}</span></a>`));
    if (!conProv.size && indp.length)
      tarjetas.push(`<a class="tarjeta cifra invita" href="${RAIZ}provincia"><span class="c-lab">${tr("Tu provincia")}</span><span class="c-txt">${tr("Elegí una provincia para ver sus datos de esta sección junto a los del país.")}</span></a>`);
    // en una categoría (etapa 36), después de su fila de secciones, donde el constructor dejó las tarjetas vacías
    (intro.nextElementSibling?.matches(".subsecciones") ? intro.nextElementSibling : intro).insertAdjacentHTML("afterend", `<div class="en-cifras"><h2>${tr("En cifras")}</h2><div class="cifras-grid">${tarjetas.slice(0, 5).join("")}</div></div>`);
  }
};
/* Minigráfico de cada tarjeta de "En cifras" (etapa 16, idea de un tablero que compartió el autor). Resuelve lo que en octubre de 2026
   descartó los minigráficos dentro de las tarjetas (a 48 x 18 píxeles no se leían): al pasar el mouse por una tarjeta, o con el foco del
   teclado, un cuadro más grande muestra la serie del país de esa cifra (hasta diez datos, con el de la tarjeta resaltado en amarillo) o,
   si la ficha solo tiene datos por provincia, las 24 jurisdicciones ordenadas con la línea del país. En las pantallas táctiles no aparece:
   tocar la tarjeta lleva a la ficha. Las tarjetas sin datos para eso (por ejemplo las de Política, salvo los ATN) no muestran nada. */
// (en inglés, como los semestres cortos de la portada: "Jan.–June 2026")
const semCorto = r => IDIOMA === "en" ? `${r.semestre === 1 ? "Jan.–June" : "July–Dec."} ${r.anio}` : `${r.semestre === 1 ? "1.er" : "2.º"} sem. ${r.anio}`;
// (en inglés, como los diarios de Estados Unidos: "Oct. 2026", "June 2026")
const mesCorto = p => { const [y, m] = p.split("-"); return IDIOMA === "en" ? `${["Jan.", "Feb.", "March", "April", "May", "June", "July", "Aug.", "Sept.",
  "Oct.", "Nov.", "Dec."][+m - 1]} ${y}` : `${MESES[+m - 1].slice(0, 3)} ${y}`; };
const serieM = (tit, d, f, n = 10, hl = null) => ({tit, d: d.filter(x => x[1] != null && isFinite(x[1])).slice(-n), f, hl});
const provM = (tit, filas, k, pais, f) => ({tit, prov: filas.filter(r => r[k] != null && NOMBRES[r.codigo_indec]).map(r => ({c: r.codigo_indec, v: r[k]})), pais, f});
const TOT_DIP = (() => { const r = T.representacion_provincias || []; return r.length ? d3.sum(r, x => x.poblacion) / d3.sum(r, x => x.diputados) : null; })();
const SERIE_CIFRA = {
  "f-petroleo": () => serieM("Producción de petróleo, miles de barriles por día, promedio de cada año", T.hidrocarburos_anual.map(r => [r.anio, r.pet_total]), n0),
  "x-pet-shale": () => serieM("Petróleo no convencional, % de la producción de cada año", T.hidrocarburos_anual.map(r => [r.anio, r.pct_pet_nc]), pct),
  "x-pet-ytd": () => SERIE_CIFRA["f-petroleo"](),
  "f-gas": () => serieM("Producción de gas natural, millones de m³ por día, promedio de cada año", T.hidrocarburos_anual.map(r => [r.anio, r.gas_total]), n1),
  "f-gas-hogares": () => provM("Hogares que cocinan con gas de red, en %, Censo 2022", T.vivienda_provincias, "pct_gas_red", VV.pct_gas_red, pct),
  "f-gas-consumo": () => provM(`Gas natural por usuario residencial, m³ en ${e.gas_anio}`, T.gas_usuario_provincias, "m3_usuario", e.gas_pais, n0),
  "f-salarios": () => provM(`Salario bruto promedio, pesos en ${SA.mes}`, T.salarios_provincias, "salario", SA.pais, n0),
  "f-salario-docente": () => provM(`Salario bruto de un maestro de grado, pesos en ${DC.trim}`, T.salario_docente, "bruto", DC.pais, n0),
  "f-inversion-educativa": () => provM(`Inversión por alumno de gestión estatal, pesos en ${IE.anio}`, T.inversion_educativa, "gasto_por_alumno", IE.pais, n0),
  "f-homicidios": () => serieM("Víctimas de homicidios dolosos cada 100.000 habitantes", T.delitos_serie.map(r => [r.anio, r.homicidios]), n1),
  "f-robos": () => serieM("Robos registrados cada 100.000 habitantes", T.delitos_serie.map(r => [r.anio, r.robos]), n0),
  "x-hurtos": () => serieM("Hurtos registrados cada 100.000 habitantes", T.delitos_serie.map(r => [r.anio, r.hurtos]), n0),
  "f-delitos": () => serieM("Delitos registrados cada 100.000 habitantes", T.delitos_serie.map(r => [r.anio, r.total]), n0),
  "f-carceles": () => serieM("Personas privadas de libertad cada 100.000 habitantes", T.carceles_serie.map(r => [r.anio, r.tasa]), n0),
  // gobierno (etapa 25)
  "f-cuentas-nacion": () => serieM("Resultado primario del Sector Público Nacional, % del PBI", GBN.mini, pct),
  "f-deuda": () => serieM("Deuda bruta de la Administración Central, % del PBI", T.deuda_pbi.map(r => [r.periodo.includes("T") ? (IDIOMA === "en" ? `Q${r.periodo[0]} ` : `${r.periodo[0]}T `) + r.periodo.slice(2) : r.periodo, r.pct_pbi]), pct),
  "f-empleo-publico": () => provM(`Cargos en la administración provincial cada 1.000 habitantes, ${GBC.anio}`, T.empleo_publico_provincias, "cada_1000", GBC.cada_1000, n1),
  "f-impuestos-provinciales": () => provM(`Impuestos provinciales, pesos por habitante, ${GBP.anio}`, T.impuestos_provinciales, "por_habitante", GBP.pais, n0),
  // migraciones (etapa 25)
  "f-nacidos-otro-pais": () => provM("Personas nacidas en otro país, % de la población, 2022", T.nacidos_otro_pais_provincias, "pct_otro_pais", MGC.pct, pct),
  "f-migracion-interna": () => provM("Personas nacidas en otra provincia, % de la población, 2022", T.nacidos_otro_pais_provincias, "pct_otra_provincia", MGC.otra_pct, pct),
  "f-migracion-historia": () => serieM("Personas nacidas en otro país, % de la población de cada censo", T.migracion_censos.map(r => [r.anio, r.nacidos_otro_pais_pct]),
    pct, 11, MGH.max_anio),
  "f-radicaciones": () => serieM("Residencias otorgadas por año", T.radicaciones_anual.map(r => [r.anio, r.total]), n0),
  "f-argentinos-exterior": () => serieM("Personas nacidas en la Argentina que viven en otro país", T.argentinos_exterior.map(r => [r.anio, r.personas]), n0),
  // economía y precios (etapa 25): los últimos diez meses de cada cifra
  "f-inflacion": () => serieM("Inflación en doce meses, mes a mes", EIP.mini_ia.map(([p, v]) => [mesCorto(p), v]), pct),
  "x-inflacion-mes": () => serieM("Inflación de cada mes", EIP.mini_m.map(([p, v]) => [mesCorto(p), v]), pct),
  "f-salario-minimo": () => serieM("Salario mínimo, % de la canasta básica total de un hogar de cuatro integrantes del Gran Buenos Aires", ESM.mini.map(([p, v]) => [mesCorto(p), v]), pct),
  "f-canastas": () => serieM("Canasta básica total de un hogar de cuatro integrantes del Gran Buenos Aires, pesos", ECB.mini.map(([p, v]) => [mesCorto(p), v]), n0),
  "f-salario-real": () => serieM("Salario registrado privado descontada la inflación, cambio en doce meses", ESR.mini.map(([p, v]) => [mesCorto(p), v]), pct),
  "f-emae": () => serieM("Actividad económica, cambio frente al mismo mes del año anterior", EMA.mini.map(([p, v]) => [mesCorto(p), v]), pct),
  "f-supermercados": () => serieM("Ventas en supermercados, cambio frente al mismo mes del año anterior", ESU.mini.map(([p, v]) => [mesCorto(p), v]), pct),
  "f-electricidad-provincias": () => provM(`Electricidad de los hogares, kWh por habitante en ${e.el_ult}`, T.electricidad_provincias, "kwh_hab", e.el_pais, n0),
  "f-subsidios": () => serieM("Subsidios económicos a la energía, % del PBI de cada año", T.subsidios_energia.map(r => [r.anio, r.pct_pbi]), pct2),
  "f-hidro-provincias": () => provM("Petróleo, miles de barriles por día, doce meses más recientes", T.hidrocarburos_provincias, "pet_kbd", null, n0),
  "x-vaca-muerta": () => SERIE_CIFRA["f-hidro-provincias"](),
  "f-reservas": () => serieM("Reservas comprobadas de petróleo, años de producción", T.reservas_hidrocarburos.map(r => [r.anio, r.horizonte_pet]), n1),
  "f-regalias": () => provM("Regalías, % de los ingresos totales de cada provincia", T.regalias_provincias, "pct_regalias", null, pct),
  "f-balanza-energetica": () => serieM("Saldo del comercio exterior de energía, millones de dólares por año", T.balanza_energetica.map(r => [r.anio, r.saldo]), n0),
  "f-empleo-hidro": () => provM("Puestos asalariados registrados en petróleo y gas", T.empleo_construccion_provincias.filter(r => r.petroleo_gas > 0), "petroleo_gas", null, n0),
  "f-isac": () => serieM("Actividad de la construcción, promedio de cada año, índice 2004 = 100", T.isac_anual.map(r => [r.anio, r.isac]), n1),
  "x-construccion-ytd": () => SERIE_CIFRA["f-isac"](),
  "f-empleo-construccion": () => provM("Asalariados registrados en la construcción cada 1.000 habitantes", T.empleo_construccion_provincias, "construccion_cada_1000", CN.emp_cada_1000, n1),
  "x-ocupados-construccion": () => provM("Personas ocupadas en la construcción, % de las ocupadas, Censo 2022", T.vivienda_provincias, "pct_ocupados_construccion", VV.pct_ocupados_construccion, pct),
  "f-costo": () => serieM("Costo de la construcción dividido por los precios al consumidor, diciembre de cada año y el último mes", T.costo_anual.map(r => [r.periodo.endsWith("-12") ? r.periodo.slice(0, 4) : IDIOMA === "en" ? mesCorto(r.periodo) : MESES[+r.periodo.slice(5, 7) - 1].slice(0, 3) + " " + r.periodo.slice(2, 4), r.icc_real]), n1),
  "f-vivienda": () => provM("Hogares que alquilan, en %, Censo 2022", T.vivienda_provincias, "pct_alquila", VV.pct_alquila, pct),
  "x-viviendas-construccion": () => provM("Viviendas en construcción cada 1.000 viviendas, Censo 2022", T.vivienda_provincias, "construccion_cada_1000", VV.construccion_cada_1000, n1),
  "f-empleo": () => provM("Asalariados privados registrados cada 100 habitantes", T.empleo_provincias, "cada_100", R.empleo.cada_100_pais, n1),
  "f-exportaciones": () => provM("Dólares exportados por habitante", T.exportaciones_provincias, "usd_por_habitante", nv.ex_pc_pais, n0),
  "f-fiscal": () => provM("Recursos propios, en % de los ingresos de cada provincia", T.fiscal_provincias, "autonomia", null, pct),
  "f-empresas": () => provM("Empleadores con personal cada 1.000 habitantes", T.empleadores_provincias, "cada_1000_hab", EMR.pais_1000, n1),
  "x-emp-top": () => SERIE_CIFRA["f-empresas"](),
  "f-dinamica-empresas": () => serieM("Cambio neto de empresas por año: tasa de entrada menos tasa de salida", T.empresas_serie_pais.map(r => [r.anio, r.tasa_neta]), sg),
  "x-emp-saldo": () => SERIE_CIFRA["f-dinamica-empresas"](),
  "x-emp-negativos": () => SERIE_CIFRA["f-dinamica-empresas"](),
  "f-pobreza-ninez": () => serieM("Pobreza de las personas de 0 a 17 años en los 31 aglomerados urbanos, por semestre", T.pobreza_ninez.map(r => [semCorto(r), r.pobreza_0_17]), pct, 8),
  "f-pobreza": () => serieM("Pobreza en los 31 aglomerados urbanos, por semestre", T.pobreza_serie.map(r => [semCorto(r), r.pobreza_personas]), pct, 8),
  "x-indigencia": () => serieM("Indigencia en los 31 aglomerados urbanos, por semestre", T.pobreza_serie.map(r => [semCorto(r), r.indigencia_personas]), pct, 8),
  "f-censo": () => provM("Hogares con desagüe a red cloacal, en %, Censo 2022", T.censo2022_provincias, "cloaca", nv.censo.cloaca, pct),
  "f-internet": () => provM("Accesos a internet fijo cada 100 hogares", T.internet_fijo_provincias, "accesos_100_hogares", null, n1),
  "f-esperanza": () => provM(`Esperanza de vida al nacer, en años, ${nv.ev_anio}`, T.esperanza_vida_provincias, "total", nv.ev_pais, n1),
  "f-transito": () => provM(`Muertes en siniestros viales por año cada 100.000 habitantes, ${TRN.desde} a ${TRN.hasta}`, T.transito_provincias, "cada_100000", TRN.pais, n1),
  "f-causas-muerte": () => provM(`Muertes por año cada 100.000 habitantes, ajustadas por edad, ${CM.desde} a ${CM.hasta}`, T.causas_muerte_provincias, "tasa_total", CM.pais, n0),
  "x-ev-brecha": () => provM(`Años más de esperanza de vida de las mujeres que de los varones, ${nv.ev_anio}`,
    T.esperanza_vida_provincias.map(r => ({...r, brecha: r.mujeres - r.varones})), "brecha", nv.ev_m - nv.ev_v, n1),
  "f-mortalidad": () => provM(`Mortalidad infantil cada 1.000 nacidos vivos, promedio de ${mo.tri_act}`, T.mortalidad_infantil_provincias, "tmi_actual", mo.pais_act, n1),
  "f-aprender": () => provM(`Matemática en 6° grado: % en nivel satisfactorio o avanzado, Aprender ${ap.anio}`, T.aprender_provincias, "mat_logra", ap.mat, pct),
  "x-aprender-len": () => provM(`Lengua en 6° grado: % en nivel satisfactorio o avanzado, Aprender ${ap.anio}`, T.aprender_provincias, "len_logra", ap.len, pct),
  "x-aprender-debajo": () => provM(`Matemática en 6° grado: % por debajo del nivel básico, Aprender ${ap.anio}`, T.aprender_provincias, "mat_debajo", ap.mat_debajo, pct),
  "f-escolarizacion": () => provM(`Escolarización secundaria, en %, ${es.fin}`, T.escolarizacion_secundaria_provincias, "tasa_final", es.pais_fin, pct),
  "f-pisa": () => serieM("Argentina en matemática en PISA, por edición (sin 2015, que no es comparable)", T.pisa_argentina_ocde.map(r => [r.anio, r.arg_mat_grafico]), n0),
  "x-nacimientos": () => serieM("Nacimientos por año", T.nacimientos.map(r => [r.anio, r.nacimientos]), n0),
  "f-adolescentes": () => serieM("Nacimientos de madres menores de 20 años, cada 100, por año", T.nacimientos.map(r => [r.anio, r.pct_madres_menores_20]), n1),
  "f-exporta-rubros": () => serieM("Exportaciones de bienes por año, en miles de millones de dólares", T.exportaciones_rubros_anual.map(r => [r.anio, r.total / 1000]), n1, 12),
  "f-balanza": () => serieM("Saldo del comercio de bienes por año, en millones de dólares", T.balanza_comercial.map(r => [r.anio, r.saldo]), n0, 12),
  "f-importaciones": () => serieM("Importaciones de bienes por año, en miles de millones de dólares", T.balanza_comercial.map(r => [r.anio, r.importaciones / 1000]), n1, 12),
  "f-cuenta-corriente": () => serieM("Saldo de la cuenta corriente por año, en millones de dólares", T.cuenta_corriente.map(r => [r.anio, r.cuenta_corriente]), n0, 12),
  "f-riesgo-pais": () => T.riesgo_pais && serieM("Riesgo país, promedio del mes en puntos básicos, diciembre de cada año, el último mes completo y el mes en curso",
    [...T.riesgo_pais].reverse().filter((r, i, t) => r.mes.endsWith("-12") || r.mes === SX.riesgo_pais.mes_completo || i === t.length - 1).map(r => [r.mes.endsWith("-12") ? r.mes.slice(0, 4) : mesCorto(r.mes), r.spread_pb]), n0, 12),
  "f-reservas-bcra": () => T.reservas_bcra && serieM("Reservas del Banco Central, en miles de millones de dólares, diciembre de cada año y el último mes",
    T.reservas_bcra.filter((r, i, t) => r.mes.endsWith("-12") || i === t.length - 1).map(r => [r.mes.endsWith("-12") ? r.mes.slice(0, 4) : mesCorto(r.mes), r.millones_usd / 1000]), n1, 12),
  "f-exporta-provincias": () => provM(`Exportaciones por provincia de origen, en millones de dólares, ${SX.provincias.anio}`, T.exportaciones_provincias, "millones_usd", null, n0),
  "f-poblacion-proy": () => provM(`Variación de la población proyectada entre ${PPY.anio} y ${PPY.anio_fin}, en %`, T.poblacion_proyectada_provincias, "var_pct", PPY.var_pct, conSigno),
  "x-vejez": () => serieM("Personas de 65 años o más cada 100 de 15 a 64, proyección del INDEC",
    T.envejecimiento_pais.filter(r => (r.anio - T.envejecimiento_pais[0].anio) % 2 === 0 || r.anio === EV.anio).map(r => [r.anio, r.vejez]), n1, 12, EV.anio),
  "x-jubilaciones": () => serieM("Aportantes por cada jubilación o pensión de ANSES, por año", T.jubilaciones_aportantes.map(r => [r.anio, r.aportantes_por_beneficio]), n2),
  "f-extranjeros": () => provM("Personas nacidas en otro país con DNI argentino, cada 100 habitantes", T.extranjeros_provincias, "cada_100", nv.xt_pais, n1),
  "x-representacion": () => provM("Habitantes por banca de diputado", T.representacion_provincias, "hab_por_diputado", TOT_DIP, n0),
  "x-atn": () => serieM(`Aportes del Tesoro Nacional por año, en miles de millones de pesos de ${TRR.ult}`, T.transferencias_serie.map(r => [r.anio, r.atn]), n0),
  "f-sube": () => serieM("Tarjetas SUBE por día hábil, en millones, por mes", T.sube_dia_habil.map(r => [mesCorto(r.periodo), r.total == null ? null : r.total / 1e6]), n2),
  "x-sube-var": () => SERIE_CIFRA["f-sube"](),
  "x-sube-trenes": () => serieM("Tarjetas SUBE en trenes por día hábil, en miles, por mes", T.sube_dia_habil.map(r => [mesCorto(r.periodo), r.tren == null ? null : r.tren / 1e3]), n0),
  "f-patentes": () => serieM("Motos nuevas inscriptas por año", T.patentamientos_anual.map(r => [r.anio, r.motos]), n0),
  "f-trenes-pasajeros": () => T.trenes_pasajeros && serieM("Pasajeros de los trenes del Área Metropolitana, en millones, por año", T.trenes_pasajeros.map(r => [r.anio, r.amba == null ? null : r.amba / 1e6]), n1),
  "f-trenes-cargas": () => T.trenes_cargas && serieM("Carga de los trenes, en millones de toneladas, por año", T.trenes_cargas.map(r => [r.anio, r.toneladas / 1e6]), n1),
  "f-patentes-prov": () => provM("Autos nuevos cada 1.000 habitantes", T.patentamientos_provincias, "autos_1000", au.pais_1000, n1),
  "f-combustibles": () => provM(`Nafta súper, pesos por litro, mediana de las estaciones, ${CB.mes}`, T.combustibles_provincias, "nafta", CB.nafta, n0),
  "f-hogares": () => serieM(`Demanda eléctrica total, índice ${T.energia_hogares[0].anio} = 100`, T.energia_hogares.map(r => [r.anio, r.idx_demanda]), n0),
  "x-hogares-crec": () => serieM(`Demanda eléctrica de los hogares, índice ${T.energia_hogares[0].anio} = 100`, T.energia_hogares.map(r => [r.anio, r.idx_residencial]), n0),
  "x-demanda-total": () => serieM("Demanda eléctrica total por año, en gigavatios hora", T.energia_hogares.map(r => [r.anio, r.total]), n0),
  "x-demanda-ytd": () => SERIE_CIFRA["x-demanda-total"](),
  "f-meses": () => { const c = s => IDIOMA === "en" ? EN.f.mesCorto(MESES.indexOf(s) + 1) : s.slice(0, 3);
    return serieM("Demanda eléctrica por mes, en gigavatios hora", T.energia_estacionalidad.map(r => [c(MESES[r.mes - 1]), r.gwh]), n0, 12, c(e.mes_max)); },
  "f-olimpicos-medallas": () => serieM("Medallas en cada Juego Olímpico de verano", T.olimpicos_ediciones.filter(r => r.temporada === "verano").map(r => [r.anio, r.medallas]), n0),
  "f-receptivo": () => serieM("Turistas no residentes por año, en millones", T.turistas_no_residentes_anual.map(r => [r.anio, r.turistas / 1e6]), n1),
  "x-turistas-doce": () => SERIE_CIFRA["f-receptivo"](),
  "f-hoteles": () => serieM("Viajeros en hoteles y parahoteles por año, en millones", T.viajeros_hoteles_anual.map(r => [r.anio, r.total / 1e6]), n1),
  "x-hoteles-nr": () => serieM("Viajeros en hoteles que no residen en el país, en % del total", T.viajeros_hoteles_anual.map(r => [r.anio, r.no_residentes / r.total * 100]), pct),
  "f-eti": () => provM("Turistas del exterior cada 1.000 habitantes", T.turistas_extranjeros_provincias, "cada_1000", null, n1),
  "f-protegida": () => provM("Territorio dentro de áreas protegidas, en %", T.areas_protegidas_provincias, "pct_territorio", nt.pct, pct),
  "f-emisiones": () => provM(`Emisiones por habitante, toneladas de CO₂ equivalente en ${GEI.anio}`, T.emisiones_provincias, "t_hab", GEI.pais_t_hab, n1),
  "f-parques": () => serieM("Superficie de las áreas protegidas nacionales, millones de hectáreas, por año", T.parques_nacionales_historia.map(r => [r.anio, (r.ha_terrestres + r.ha_marinas) / 1e6]), n1),
  "f-visitas": () => serieM("Visitas a parques nacionales por año, en millones", T.visitas_parques_nacionales.map(r => [r.anio, r.total / 1e6]), n1),
  "f-pesca": () => serieM("Pescados y mariscos desembarcados por año, en toneladas", T.desembarques_especies.map(r => [r.anio, r.Total]), n0),
  "f-carne": () => serieM("Carne vacuna por habitante, en kilos por año", T.carne_vacuna.map(r => [r.anio, r.kg_por_habitante]), n1),
  "f-vino": () => serieM("Vino vendido en el país, en litros por habitante por año", T.vino_mercado_interno.map(r => [r.anio, r.litros_por_habitante]), n1),
  "f-yerba": () => serieM("Yerba mate por persona, en kilos por año", T.cafe_yerba.map(r => [r.anio, r.yerba_kg_por_habitante]), n1),
  "f-yerba-exportacion": () => serieM("Yerba mate exportada, en millones de kilos por año", T.yerba_exportacion.map(r => [r.anio, r.millones_kg]), n1),
  "f-clima": () => serieM("Desvío de la temperatura media anual respecto del promedio de 1991 a 2020, en °C", T.clima_desvio.map(r => [r.anio, r.desvio_temperatura]), grados, 10, cu.cl_max_anio),
};
// en inglés, el título de cada minigráfico por id: uno que se muestra sin inglés frena
if (IDIOMA === "en") { const m = {}; enIngles("SERIE_CIFRA", m); Object.keys(SERIE_CIFRA).forEach(id => { const f = SERIE_CIFRA[id];
  SERIE_CIFRA[id] = () => { const o = f(); if (!o) return o; if (!(id in m)) enFalta(`SERIE_CIFRA ${id}`); return {...o, tit: m[id]}; }; SERIE_CIFRA[id].orig = f; }); }
// la tarjeta de una provincia elegida: sus 24 valores, con la provincia resaltada
const miniIndp = i => { const c = INDP[i]; return c && provM(`${c.lab}: ${c.det}`, c.d, c.k, c.pais, c.f); };
// el dibujo: barras de una serie (la de la tarjeta en amarillo, con su valor) o las 24 jurisdicciones ordenadas, con la línea del país
function htmlMini(o) {
  const W = 252, H = 92, top = 16, base = H - 16, esc2 = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;"})[c]);
  if (o.prov) {
    // un punto por provincia, ordenadas de mayor a menor: sin barras, la escala no necesita empezar en cero y se ven las diferencias
    // aunque los valores estén cerca (la esperanza de vida va de 72 a 79 años)
    const d = [...o.prov].sort((a, b) => b.v - a.v), n = d.length, paso = (W - 12) / (n - 1);
    const vs = d.map(x => x.v).concat(o.pais == null ? [] : [o.pais]), lo = d3.min(vs), hi = d3.max(vs), pad = (hi - lo) * .08 || 1;
    const y = v => base - (v - lo + pad) / (hi - lo + 2 * pad) * (base - top);
    const barras = d.map((x, i) => `<circle cx="${(6 + i * paso).toFixed(1)}" cy="${y(x.v).toFixed(1)}" r="${x.c === prov ? 4.5 : 3}" class="${x.c === prov ? "mini-hl" : "mini-b"}"/>`).join("");
    const linea = o.pais == null ? "" : `<line x1="0" x2="${W}" y1="${y(o.pais).toFixed(1)}" y2="${y(o.pais).toFixed(1)}" class="mini-pais"/>`;
    const elegida = prov && d.find(x => x.c === prov);
    const pie = IDIOMA === "en" ? esc2(EN.f.miniPie(EN.nom(NOMBRES[d[0].c]), o.f(d[0].v), EN.nom(NOMBRES[d[n - 1].c]), o.f(d[n - 1].v), o.pais != null ? o.f(o.pais) : null, !!linea,
        elegida ? EN.nom(NOMBRES[prov]) : null, elegida ? o.f(elegida.v) : null))
      : `Más alto: ${esc2(NOMBRES[d[0].c])} (${o.f(d[0].v)}). Más bajo: ${esc2(NOMBRES[d[n - 1].c])} (${o.f(d[n - 1].v)}).` +
      (o.pais != null ? ` País: ${o.f(o.pais)}${linea ? ", la línea punteada" : ""}.` : "") + (elegida ? ` En amarillo, ${esc2(NOMBRES[prov])} (${o.f(elegida.v)}).` : "");
    return `<span class="mini-tit">${esc2(o.tit)}${tr(". Las 24 jurisdicciones, de mayor a menor")}</span><svg class="mini" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${barras}${linea}</svg><span class="mini-pie">${pie}</span>`;
  }
  const d = o.d, n = d.length, g = 4, bw = (W - g * (n - 1)) / n, hi = o.hl != null ? Math.max(0, d.findIndex(x => String(x[0]) === String(o.hl))) : n - 1;
  const max = Math.max(0, d3.max(d, x => x[1])), min = Math.min(0, d3.min(d, x => x[1])), y = v => base - (v - min) / (max - min || 1) * (base - top);
  const barras = d.map((x, i) => `<rect x="${(i * (bw + g)).toFixed(1)}" y="${Math.min(y(x[1]), y(0)).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1, Math.abs(y(x[1]) - y(0))).toFixed(1)}" rx="2" class="${i === hi ? "mini-hl" : "mini-b"}"/>`).join("");
  const cx = hi * (bw + g) + bw / 2, ancla = cx < 40 ? "start" : cx > W - 40 ? "end" : "middle";
  const valor = `<text x="${(ancla === "start" ? hi * (bw + g) : ancla === "end" ? hi * (bw + g) + bw : cx).toFixed(1)}" y="${(Math.min(y(d[hi][1]), y(0)) - 4).toFixed(1)}" text-anchor="${ancla}" class="mini-v">${esc2(o.f(d[hi][1]))}</text>`;
  const cero = min < 0 ? `<line x1="0" x2="${W}" y1="${y(0).toFixed(1)}" y2="${y(0).toFixed(1)}" class="mini-cero"/>` : "";
  const rotulos = `<text x="0" y="${H - 2}" class="mini-x">${esc2(d[0][0])}</text><text x="${W}" y="${H - 2}" text-anchor="end" class="mini-x">${esc2(d[n - 1][0])}</text>`;
  return `<span class="mini-tit">${esc2(o.tit)}</span><svg class="mini" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${cero}${barras}${valor}${rotulos}</svg>`;
}
(() => {
  const PUNTERO = matchMedia("(hover: hover) and (pointer: fine)");
  let actual = null;
  const datoDe = c => { const k = c.dataset.k || ""; return k.startsWith("p:") ? miniIndp(+k.slice(2)) : SERIE_CIFRA[k]?.(); };
  const ver = c => {
    const o = datoDe(c); if (!o || (o.prov ? o.prov.length < 4 : o.d.length < 3)) return;
    tip.innerHTML = htmlMini(o); tip.classList.add("tip-cifra", "on"); actual = c; c.setAttribute("aria-describedby", "tip");
    const r = c.getBoundingClientRect(), pr = document.body.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
    // arriba de la tarjeta, o debajo si arriba no entra (la barra fija ocupa los primeros 72 píxeles)
    const arriba = r.top - th - 12 > 88;
    tip.classList.toggle("abajo", !arriba);
    tip.style.left = Math.max(8, Math.min(r.left - pr.left + r.width / 2 - tw / 2, document.documentElement.clientWidth - tw - 8)) + "px";
    tip.style.top = (arriba ? r.top - pr.top - th - 10 : r.bottom - pr.top + 10) + "px";
  };
  const ocultar = () => { if (!actual) return; actual.removeAttribute("aria-describedby"); actual = null; tip.classList.remove("on"); };
  const tarjeta = ev => ev.target.closest?.(".en-cifras .cifra");
  document.addEventListener("pointerover", ev => { const c = tarjeta(ev); if (c && c !== actual && ev.pointerType === "mouse" && PUNTERO.matches) ver(c); });
  document.addEventListener("pointerout", ev => { const c = tarjeta(ev); if (c && c === actual && !c.contains(ev.relatedTarget)) ocultar(); });
  document.addEventListener("focusin", ev => { const c = tarjeta(ev); if (c) ver(c); });
  document.addEventListener("focusout", ev => { if (tarjeta(ev)) ocultar(); });
  document.addEventListener("keydown", ev => { if (ev.key === "Escape") ocultar(); });
  // al bajar por la página el cuadro se cierra, salvo que la tarjeta tenga el foco del teclado (el navegador corre la página al darle
  // el foco para que no quede debajo de la barra): ahí el cuadro se reacomoda
  let cuadro = 0;
  addEventListener("scroll", () => {
    if (!actual) return;
    if (actual !== document.activeElement) return ocultar();
    cancelAnimationFrame(cuadro); cuadro = requestAnimationFrame(() => actual && ver(actual));
  }, {passive: true});
})();
/* Datos destacados, "Pulso" (15 de noviembre de 2026): entre cinco bocetos con capturas, el autor eligió un tablero con un minigráfico en cada dato, "sin el
   botón de todos, solo los filtros, y mucho más lindos, con transiciones más lindas". El conmutador de los cuatro grupos (su marca se desliza, como en todo el
   sitio) deja a la vista un grupo, que entra con un fundido escalonado de a lo sumo 150 ms entre la primera celda y la última. Con movimiento reducido,
   solo el fundido. El grupo queda en el enlace (?grupo=estado). Cada minigráfico sale de SERIE_CIFRA, el mismo de "En cifras": la serie del país, con el
   dato de la celda en amarillo, o las 24 jurisdicciones en una tira, con la raya del país. Se bajan solo las tablas del grupo que se ve */
(() => {
  const conm = document.querySelector(".dd-grupos");
  if (!conm) return;
  const grupos = [...document.querySelectorAll(".dd-grupo")], bots = [...conm.querySelectorAll("button")];
  const esc3 = t => String(t).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"})[c]);
  // las tablas que lee cada minigráfico: las que nombra su función (o la que reusa) y que se bajan aparte
  const tablasDe = id => {
    // (en inglés cada función va envuelta para cambiar su título: se lee la original, que guarda en .orig)
    const fuente = g => g && String(g.orig || g);
    const f = SERIE_CIFRA[id]; if (!f) return [];
    const otra = fuente(f).match(/SERIE_CIFRA\["([\w-]+)"\]/), src = fuente(f) + (otra && SERIE_CIFRA[otra[1]] ? fuente(SERIE_CIFRA[otra[1]]) : "");
    return [...new Set([...src.matchAll(/\bT\.(\w+)/g)].map(m => m[1]))].filter(n => DIFERIDAS[n] && !T[n]);
  };
  const W = 240, H = 58, X0 = 4, X1 = W - 4;
  function mini(o) {
    if (o.d) {
      const d = o.d, n = d.length, ys = d.map(x => x[1]), lo = Math.min(...ys), hi = Math.max(...ys), rango = hi - lo || 1;
      const x = i => X0 + 4 + i * (X1 - X0 - 8) / (n - 1), y = v => 8 + (1 - (v - lo) / rango) * (H - 30);
      const k = o.hl != null ? Math.max(0, d.findIndex(r => String(r[0]) === String(o.hl))) : n - 1;
      const linea = d.map((r, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(r[1]).toFixed(1)}`).join("");
      const area = `${linea}L${x(n - 1).toFixed(1)} ${H - 18}L${x(0).toFixed(1)} ${H - 18}Z`;
      const lab = IDIOMA === "en" ? EN.f.ddSerie(o.tit, o.f(d[0][1]), d[0][0], o.f(d[n - 1][1]), d[n - 1][0])
        : `${o.tit}: ${o.f(d[0][1])} en ${d[0][0]} y ${o.f(d[n - 1][1])} en ${d[n - 1][0]}`;
      return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc3(lab)}"><path class="dd-area" d="${area}"/><path class="dd-linea" d="${linea}"/>` +
        `<circle class="dd-punto" cx="${x(k).toFixed(1)}" cy="${y(d[k][1]).toFixed(1)}" r="4.5"/>` +
        `<text x="${X0}" y="${H - 2}" class="dd-mx">${esc3(d[0][0])}</text><text x="${X1}" y="${H - 2}" class="dd-mx" text-anchor="end">${esc3(d[n - 1][0])}</text></svg>`;
    }
    const ps = [...o.prov].sort((a, b) => a.v - b.v), lo = ps[0].v, hi = ps[ps.length - 1].v, rango = hi - lo || 1, x = v => X0 + 6 + (v - lo) / rango * (X1 - X0 - 12);
    const pais = o.pais != null && isFinite(o.pais) && o.pais >= lo && o.pais <= hi ? `<line class="dd-pais" x1="${x(o.pais).toFixed(1)}" x2="${x(o.pais).toFixed(1)}" y1="10" y2="${H - 26}"/>` : "";
    const nomD = c => IDIOMA === "en" ? EN.nom(NOMBRES[c]) : NOMBRES[c];
    const lab = IDIOMA === "en" ? EN.f.ddProv(o.tit, o.f(lo), nomD(ps[0].c), o.f(hi), nomD(ps[ps.length - 1].c), o.pais != null ? o.f(o.pais) : null)
      : `${o.tit}: de ${o.f(lo)} en ${NOMBRES[ps[0].c]} a ${o.f(hi)} en ${NOMBRES[ps[ps.length - 1].c]}` + (o.pais != null ? `, país ${o.f(o.pais)}` : "");
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc3(lab)}"><line class="dd-eje" x1="${X0}" x2="${X1}" y1="${(H - 26) / 2 + 5}" y2="${(H - 26) / 2 + 5}"/>${pais}` +
      ps.map(r => `<circle class="dd-prov" cx="${x(r.v).toFixed(1)}" cy="${(H - 26) / 2 + 5}" r="4"/>`).join("") +
      `<text x="${X0}" y="${H - 2}" class="dd-mx">${esc3(nomD(ps[0].c))}</text><text x="${X1}" y="${H - 2}" class="dd-mx" text-anchor="end">${esc3(nomD(ps[ps.length - 1].c))}</text></svg>`;
  }
  const hechos = new Set();
  async function minis(g) {
    const datos = [...g.querySelectorAll(".dd-dato")].filter(d => !d.hidden && !hechos.has(d));
    datos.forEach(d => hechos.add(d));
    // si una tabla no llega, su minigráfico no se dibuja y la celda queda con la cifra y su texto
    await Promise.all([...new Set(datos.flatMap(d => tablasDe(d.dataset.clave)))].map(n => cargarTabla(n).catch(() => null)));
    datos.forEach(d => {
      let o = null;
      try { o = SERIE_CIFRA[d.dataset.clave]?.(); } catch (_) { o = null; }
      const caja = d.querySelector(".dd-mini");
      if (!o || (o.prov ? o.prov.length < 4 : !o.d || o.d.length < 3)) { d.classList.add("sin-mini"); caja.remove(); return; }
      caja.innerHTML = mini(o);
      caja.classList.add("lista");
    });
  }
  grupos.forEach(g => [...g.querySelectorAll(".dd-dato")].filter(d => !d.hidden).forEach((d, i) => d.style.setProperty("--k", Math.min(i, 8))));
  function elegir(id, guardar = true, animar = true) {
    const g = grupos.find(x => x.dataset.grupo === id) || grupos[0];
    bots.forEach((b, i) => { const on = b.dataset.g === g.dataset.grupo; b.setAttribute("aria-pressed", on); if (on) conm.style.setProperty("--i", i); });
    grupos.forEach(x => { x.hidden = x !== g; x.classList.remove("entra"); });
    if (animar) { void g.offsetWidth; g.classList.add("entra"); }
    minis(g);
    if (!guardar) return;
    const u = new URL(location.href);
    g === grupos[0] ? u.searchParams.delete("grupo") : u.searchParams.set("grupo", g.dataset.grupo);
    history.replaceState(history.state, "", u);
  }
  conm.hidden = false;
  bots.forEach(b => b.addEventListener("click", () => { if (b.getAttribute("aria-pressed") !== "true") elegir(b.dataset.g); }));
  elegir(new URLSearchParams(location.search).get("grupo") || grupos[0].dataset.grupo, false, false);
})();
if (PAGINA !== "inicio") {
  pintarCifras(); alCambiarProv.push(pintarCifras);
  // en el celular, la fila de secciones (la escribe el constructor) se desliza hasta la actual, y la fila de la categoría (etapa 36) igual.
  // Se mide en la pantalla y se vuelve a acomodar cuando llegan las letras y al terminar la carga (25 de octubre de 2026): acomodada una
  // sola vez en el primer cuadro, cuando los anchos todavía no eran los finales, la sección actual quedaba cortada a la izquierda
  // ("BAJO" en lugar de "Trabajo" en 320 píxeles). Si la persona ya movió la fila, no se la toca
  for (const sel of [".pildoras", ".subsecciones"]) {
    const cur = document.querySelector(sel + " [aria-current]");
    if (!cur) continue;
    const fila = cur.parentElement;
    let tocada = false, propio = false;
    fila.addEventListener("scroll", () => { if (!propio) tocada = true; propio = false; }, {passive: true});
    const alinear = () => {
      if (tocada) return;
      const antes = fila.scrollLeft;
      fila.scrollLeft = Math.max(0, antes + cur.getBoundingClientRect().left - fila.getBoundingClientRect().left - (parseFloat(getComputedStyle(fila).paddingLeft) || 0)
                                    - (sel === ".pildoras" ? 0 : 22));
      propio = fila.scrollLeft !== antes;
    };
    requestAnimationFrame(alinear);
    document.fonts?.ready.then(() => requestAnimationFrame(alinear));
    addEventListener("load", () => requestAnimationFrame(alinear), {once: true});
  }
}

/* buscador de la lupa y de la portada: secciones, fichas, preguntas, artículos, piezas, provincias y herramientas de todo el sitio (cada
   página tiene el índice entero). Desde la Fase 2 (paso 3, 23 de octubre de 2026): indexa también los cuatro artículos de series, las
   piezas de Dato por dato, el consultor de pobreza, el Explorador de relaciones y Contacto, agrupa los resultados como la barra (Fichas,
   Temas, Provincias, Historias, Herramientas, Laboratorio y Datina), se recorre con las flechas (patrón combobox de WAI-ARIA, como el selector de
   provincias), un aviso aparte dice cuántos resultados hay y, si no hay ninguno, ofrece seguir en el catálogo de datos con lo escrito, ver
   los temas o una pregunta de ejemplo. Desde el 26 de octubre de 2026, arriba de los resultados, una respuesta rápida sin IA (respuesta()) */
(() => {
  const btn = document.getElementById("lupa-btn"), caja = document.getElementById("buscador");
  const ent = document.getElementById("busca"), res = document.getElementById("busca-res"), est = document.getElementById("busca-estado");
  if (!btn) return;
  const st = t => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const ir = (id, hash) => { const p = paginaDe(id); return p === PAGINA ? hash : urlPagina(p, hash); };
  // el grupo de cada página, como en la barra: lo dice el índice del sitio (MENUS en el constructor). Lo que no está en un menú es un tema
  const MENU_G = {provincias: "Provincias", historias: "Historias", herramientas: "Herramientas", laboratorio: "Laboratorio"};
  const grupoPag = id => MENU_G[SITIO.menu[id]] || "Temas";
  const SEC_FICHA = Object.fromEntries(SITIO.fichas.map(f => [f[0], f[1]]));
  const FUENTE = Object.fromEntries(SITIO.fichas.map(f => [f[0], f[9] || ""]));
  let IDX;
  const armar = () => {
    IDX = [];
    Object.values(SEC).forEach(t => IDX.push({t: t.t, g: grupoPag(t.id), u: urlPagina(t.id), x: t.x, sec: 1}));
    IDX.push({t: "Tu provincia", g: "Provincias", u: "provincia", x: "perfil provincia provincias comparar país posición historia", sec: 1});
    Object.entries(NOMBRES).forEach(([c, n]) => IDX.push({t: `${n} en números`, g: "Provincias", u: urlProv(c), x: n, sec: 2, c}));
    IDX.push({t: "Dato por dato", g: "Historias", u: "dato-por-dato", x: "piezas visuales gráficos", sec: 1});
    IDX.push({t: "¿Qué gobierno designó a cada juez de la Corte Suprema?", g: "Historias", u: "corte-suprema",
      x: "corte suprema justicia jueces ministros designación presidentes gobiernos de facto poder judicial dato por dato", sec: 1});
    IDX.push({t: tr("¿Qué cambió en la Constitución desde 1853?"), g: "Temas", sm: nombreSec("politica"), u: "politica#g-constitucion", x: tr("constitución nacional reforma artículo preámbulo texto completo 1853 1860 1866 1898 1949 1957 1994 14 bis")});
    SITIO.lab.forEach(([id, t]) => IDX.push({t, g: "Historias", sm: "Dato por dato", u: "dato-por-dato#" + id, x: "dato por dato pieza visual"}));
    IDX.push({t: "Consultor de pobreza", g: "Temas", u: "pobreza/", x: "pobreza indigencia aglomerado partido comuna consultas sql parquet descargar", sec: 1});
    IDX.push({t: "Explorador de relaciones", g: "Datina", u: "relaciones", x: "de dónde sale cada número origen fuentes organismos archivos", sec: 1});
    IDX.push({t: "Sobre nosotros", g: "Datina", u: "nosotros", x: "propósito quiénes fuentes principios cómo se hace método"});
    IDX.push({t: "Contacto", g: "Datina", u: "contacto", x: "escribir mensaje correo consultas sugerencias"});
    SITIO.fichas.forEach(([id, sec, tit, kt, kl, , trasAyuda, sub, ks]) => {
      // el título y el texto de muchas fichas se calculan (TX): en otra página se leen de ahí
      const h = (TX[kt] || tit || "").trim(); if (!h) return;
      // las fichas de suicidio llevan a las líneas de ayuda, que van justo antes
      const ancla = NOTA_A_LA_VISTA.has(id) && trasAyuda ? "#ayuda-suicidio" : "#" + id;
      IDX.push({t: h, g: "Fichas", sm: nombreSec(sec), u: ir(id, ancla), x: (TX[ks] || sub || "") + " " + (TX[kl] || "") + " " + (CLAVE[id]?.[1] || ""), f: id});
    });
    // una pregunta que lleva a una ficha que se unió a otra (R7) abre su pestaña en la ficha que quedó
    PREG.forEach(([q, a, h]) => {
      const vieja = h.slice(1), id = (SITIO.alias || {})[vieja] || vieja;
      if (paginaDe(id)) IDX.push({t: q, g: "Fichas", sm: nombreSec(SEC_FICHA[id]), u: ir(vieja, h), x: a, f: id});
    });
    // todos los artículos: los de cruces y, desde el paso 3, también los de series. Desde el 25 de noviembre de 2026 (plan técnico, fase 5) salen
    // del índice del sitio, en el orden de la lista de Artículos y con su bajada (dek), que 03 lee de los artículos: la lupa ya no necesita su
    // código. El texto que se busca es el de antes, que dejaba un lugar vacío entre la bajada y la sección
    SITIO.articulos.forEach(([id, titulo, , sec, dek]) => IDX.push({t: titulo, g: "Historias", sm: "Artículo", u: urlPagina(id), x: `${dek}  ${nombreSec(sec)}`, sec: 1}));
    IDX.forEach(d => { d.tt = st(d.t); d.xx = st(d.x); });
  };
  // lo escrito, marcado en cada resultado (rediseño de la navegación, 28 de noviembre de 2026): sin mirar tildes ni mayúsculas, como la
  // búsqueda, así "energia" marca "Energía". Cada letra del título se compara por su forma sin tilde y se marca la original
  let PAL = [];
  const resaltar = t => {
    const ws = PAL.filter(w => w.length > 1);
    if (!ws.length) return esc(t);
    const letras = [...t], base = letras.map(c => st(c)).join(""), marca = new Array(letras.length).fill(false);
    // st() deja una letra por letra (las tildes son marcas que se van): las posiciones de base son las de letras
    if (base.length !== letras.length) return esc(t);
    ws.forEach(w => { for (let i = base.indexOf(w); i >= 0; i = base.indexOf(w, i + 1)) for (let k = i; k < i + w.length; k++) marca[k] = true; });
    let sale = "", dentro = false;
    letras.forEach((c, k) => {
      if (marca[k] !== dentro) { sale += marca[k] ? "<mark>" : "</mark>"; dentro = marca[k]; }
      sale += esc(c);
    });
    return sale + (dentro ? "</mark>" : "");
  };
  const opcion = (d, id) => `<a href="${enlaceIdioma(d.u)}" id="${id}" role="option" tabindex="-1" aria-selected="false"${d.r ? ' class="busca-resp"' : ""}>` +
    (d.sm ? `<small>${esc(d.sm)}</small>` : "") + (d.r ? cuerpoResp(d.r) : d.c ? conBandera(d.c, d.t) : `<span>${resaltar(d.t)}</span>`) + "</a>";
  // respuesta rápida (26 de octubre de 2026, opción A de docs/ia/CONSULTAS.md): si lo escrito apunta a una ficha, arriba de los
  // resultados va la cifra que el sitio ya calcula, sin IA. Con una provincia nombrada, su valor del perfil provincial (INDP) y el del
  // país, con la aclaración del caso distorsionado si la tiene. Sin provincia, la cifra destacada de la ficha (CLAVE). Si la provincia
  // no tiene ese dato no hay respuesta (la ficha sigue en los resultados): una cifra del país no contesta una pregunta por una provincia.
  // Las fichas de suicidio y la de muertes violentas no llevan cifra destacada ni entran en el perfil, así que nunca tienen respuesta
  const ALIAS_PROV = [["caba", "02"], ["capital federal", "02"], ["ciudad de buenos aires", "02"], ["ciudad autonoma", "02"],
    ["provincia de buenos aires", "06"], ["pba", "06"]];
  const PROVS = [...ALIAS_PROV, ...Object.entries(NOMBRES).map(([c, n]) => [st(n), c])].sort((a, b) => b[0].length - a[0].length);
  const VACIAS = new Set(("de del la las el los lo en y e o u a al un una unos unas por para con sin que cuanto cuanta cuantos cuantas como " +
    "cual cuales donde quien quienes hay se es son esta estan fue mas menos muy tiene tienen cada su sus provincia provincias pais argentina").split(" "));
  const CON_PERFIL = new Set(INDP.filter(e => e.d).map(e => e.id));
  // la ficha principal de los temas que más se buscan: con una palabra suelta ("inflación", "salario") la búsqueda general prefiere la
  // ficha que la tiene en la pregunta (la inflación esperada, el salario real), y la respuesta tiene que ser la del tema. Cada clave va
  // sin tildes y sin palabras vacías. Si una ficha deja de existir, su clave no se usa
  const PRINCIPAL = Object.entries({
    "f-inflacion": ["inflacion", "precios", "ipc"], "f-salarios": ["salario", "salarios", "sueldo", "sueldos", "gana", "ganan"],
    "f-empleo": ["empleo", "asalariados"], "f-empleo-publico": ["empleo publico", "empleados publicos", "cargos publicos"], "f-pobreza": ["pobreza", "pobres", "indigencia"], "f-combustibles": ["nafta", "combustible", "combustibles", "gasoil"],
    "f-ant-mapa": ["antartida", "mapa antartida", "bases antartida", "bases antarticas"], "f-ant-bases": ["marambio", "orcadas", "base esperanza", "base carlini", "belgrano ii", "base san martin", "base petrel"],
    "f-ant-reclamos": ["sector antartico", "reclamos antartida", "soberania antartida"], "f-ant-tratado": ["tratado antartico", "protocolo de madrid"], "f-ant-zonas": ["zonas protegidas antartida", "monumentos historicos antartida"],
    "f-ant-temperatura": ["temperatura antartida", "temperatura orcadas"], "f-ant-hielo": ["hielo marino"], "f-ant-turismo": ["turismo antartico", "turistas antartida"], "f-ant-presupuesto": ["gasto antartida", "irizar", "rompehielos"],
    "f-bcra": ["dolar"], "f-petroleo": ["petroleo"], "f-gas": ["gas"], "f-gas-consumo": ["consumo gas"], "f-homicidios": ["homicidios", "homicidio", "asesinatos"],
    "f-robos": ["robos", "hurtos"], "f-delitos": ["delitos"], "f-mortalidad": ["mortalidad infantil"], "f-esperanza": ["esperanza vida"],
    "f-poblacion-proy": ["poblacion", "habitantes"], "f-chicos-escuela": ["chicos en edad escolar", "edad escolar", "alumnos"], "f-nacimientos": ["nacimientos", "natalidad"], "f-divorcios": ["divorcio", "divorcios", "matrimonio", "matrimonios", "casamiento", "casamientos"], "f-divorcios-provincias": ["divorcios por provincia", "tasa de divorcios"], "f-estado-conyugal": ["casados", "casadas", "convivencia", "estado civil", "solteros"], "f-separados-aglomerados": ["separados", "separadas", "divorciados", "divorciadas"], "f-hijos-separados": ["padres separados", "tenencia", "hijos de padres separados"], "f-exportaciones": ["exportaciones", "exporta"],
    "f-importaciones": ["importaciones"], "f-reservas-bcra": ["reservas"], "f-riesgo-pais": ["riesgo pais", "embi", "bonos"], "f-deuda": ["deuda"], "f-haberes": ["jubilacion", "jubilados", "jubilado"],
    "f-auh": ["auh", "asignacion universal"], "f-desempleo": ["desempleo"], "f-aprender": ["aprender"], "f-escolarizacion": ["escolarizacion", "secundaria"],
    "f-censo": ["cloacas", "agua red"], "f-cobertura": ["obra social", "prepaga", "cobertura de salud", "sin cobertura"], "f-dengue": ["dengue", "mosquito"], "f-vacunas": ["vacuna", "vacunas", "vacunacion", "sarampion", "triple viral"], "f-internet": ["internet"], "f-glaciares": ["glaciares"], "f-cumbres": ["montaña", "montañas", "cerro", "cerros", "cumbre", "cumbres", "aconcagua", "altura"], "f-receptivo": ["turistas", "turismo"], "f-isac": ["construccion"],
    "f-precio-consumo": ["precio de la carne", "precio de la yerba", "precio del vino"], "f-carne": ["carne", "pollo", "cerdo"], "f-vino": ["vino"], "f-yerba": ["yerba", "mate", "cafe", "cafe o yerba"], "f-origen-cafe-yerba": ["de donde viene el cafe", "de donde viene la yerba"], "f-yerba-exportacion": ["exportacion de yerba"], "f-yerba-paises": ["yerba uruguay", "mate uruguay"], "f-electricidad-provincias": ["electricidad", "luz"], "f-subsidios": ["subsidios"],
    "f-empresas": ["empresas", "empleadores"], "f-socios-que": ["que le vendemos", "que le compramos", "comparar paises"], "f-valor-kilo": ["valor por kilo", "precio por kilo", "dolares por kilo"], "f-mayoristas": ["precios mayoristas", "mayoristas", "ipim"], "f-sectores-empleo": ["empleo por sector", "productividad"], "f-canastas": ["canasta", "canasta basica"], "f-crianza": ["crianza", "canasta de crianza", "cuota alimentaria"], "f-industria": ["industria", "produccion industrial", "ipi", "mineria"], "f-socios": ["socios comerciales", "saldo con china", "comercio con brasil", "deficit comercial con"], "f-socios-hist": ["historia del comercio exterior", "socios comerciales desde 1986"], "f-emae": ["actividad economica", "emae"], "f-carceles": ["carceles", "presos"], "f-sin-condena": ["sin condena", "presos sin condena", "procesados", "prision preventiva"],
    "f-coparticipacion": ["coparticipacion", "coparticipacion federal", "reparto de impuestos"],
    "f-grandes-empresas": ["grandes empresas", "principales empresas", "empresas más grandes", "fábricas", "plantas", "industrias", "Arcor", "Techint", "YPF"],
    "f-empresas-lideres": ["empresas líderes", "quién lidera", "petroleras", "estaciones de servicio", "sucursales bancarias", "bancos", "marcas de autos", "marca de auto más vendida", "Toyota", "Banco Nación"],
    "f-sociedades": ["sociedades", "empresas nuevas", "crear empresas", "nuevas sociedades", "emprendimientos"],
    "f-medicos": ["medicos", "medicos por habitante", "cantidad de medicos", "medico"],
    "f-hospitales": ["hospitales", "hospital", "hospitales publicos", "terapia intensiva", "hospitales por habitante"],
    "f-distancia-hospital": ["distancia al hospital", "hospital mas cercano", "lejos del hospital", "escuelas rurales", "acceso a la salud"],
    "f-escuelas-primarias": ["escuelas primarias", "escuela primaria", "cantidad de escuelas", "cuantas escuelas", "escuelas por chico"], "f-escuelas-secundarias": ["escuelas secundarias", "escuela secundaria", "colegios secundarios", "secundarias por chico"],
    "f-cobertura-suelo": ["monte nativo", "monte natural", "bosques", "desmonte", "deforestacion", "mapbiomas", "vegetacion natural"],
    "f-emisiones": ["emisiones", "gases de efecto invernadero", "efecto invernadero", "dioxido de carbono", "co2", "carbono", "metano", "huella de carbono"],
    "f-telefonia": ["telefono fijo", "telefonia fija", "linea fija", "telefonia"], "f-tv-paga": ["tv paga", "television paga", "cable", "tv por cable", "tv satelital"],
    "f-abandono": ["abandono escolar", "abandono", "repitencia", "repiten", "dejan la escuela", "desercion escolar"],
    "f-deuda-provincias": ["deuda provincial", "deuda de las provincias", "deuda por provincia", "bonos provinciales"],
    "f-desocupacion": ["desocupacion", "desocupados", "desocupada", "tasa de desocupacion"], "f-empleo-composicion": ["empleo registrado", "trabajo registrado", "trabajo no registrado", "empleo no registrado", "monotributistas", "puestos de trabajo"],
    "f-empresas-tamano": ["pymes", "pyme", "microempresas", "tamano de las empresas", "empresas por sector"],
    "f-pobreza-aglomerados": ["pobreza por region", "pobreza por ciudad", "pobreza por aglomerado"],
    "f-salario-docente": ["maestro", "maestros", "docente", "docentes", "salario docente", "sueldo docente", "salario maestro", "sueldo maestro"], "f-patentes": ["patentes", "autos"], "f-sube": ["sube"], "f-red-vial": ["rutas", "caminos", "pavimento", "asfalto", "vialidad"], "f-rutas-nacionales": ["ruta", "ruta 40", "ruta nacional", "rutas nacionales", "ruta mas larga"], "f-red-vial-provincias": ["rutas provinciales", "rutas por provincia"], "f-vias-historia": ["vias", "ferrocarril", "ferrocarriles", "vias de tren"], "f-vias-mapa": ["ramales", "vias abandonadas", "mapa de trenes"], "f-trenes-pasajeros": ["tren", "trenes", "pasajeros de tren"], "f-trenes-cargas": ["tren de carga", "trenes de carga", "carga en tren"]
  }).flatMap(([id, ks]) => ks.map(k => [k.split(" "), id]));
  const respuesta = (texto, hall) => {
    let t = ` ${st(texto).replace(/[^a-z0-9]+/g, " ").trim()} `, c = "";
    for (const [n, cod] of PROVS) if (t.includes(` ${n} `)) { c = cod; t = t.replace(` ${n} `, " "); break; }
    const tema = t.trim().split(" ").filter(w => w && !VACIAS.has(w));
    if (!tema.length) return null;
    // la ficha: la principal de un tema nombrado (si hay varias, la que tiene más palabras de lo escrito), si no la que tiene todas las
    // palabras (primero las que las tienen en la pregunta) o, si ninguna, el primer resultado
    const sirve = d => d && d.f && !NOTA_A_LA_VISTA.has(d.f) && (c ? CON_PERFIL.has(d.f) : CLAVE[d.f]);
    const tiene = d => tema.filter(w => d.tt.includes(w) || d.xx.includes(w)).length;
    // sin un tema nombrado, alguna palabra tiene que estar en la pregunta de la ficha: en el resto del texto aparece de pasada
    const pun = d => tiene(d) === tema.length && tema.some(w => d.tt.includes(w)) ? tema.length + tema.filter(w => d.tt.includes(w)).length : 0;
    let d = PRINCIPAL.filter(([ks]) => ks.every(k => tema.includes(k))).map(([ks, id]) => ({x: IDX.find(x => x.f === id), n: ks.length}))
      .filter(r => sirve(r.x)).sort((a, b) => tiene(b.x) - tiene(a.x) || b.n - a.n)[0]?.x;
    if (!d) d = IDX.filter(sirve).map(x => ({x, p: pun(x)})).filter(r => r.p).sort((a, b) => b.p - a.p)[0]?.x;
    if (!d && sirve(hall[0]) && tema.some(w => hall[0].tt.includes(w))) d = hall[0];
    if (!d) return null;
    const fuente = FUENTE[d.f] || "";
    if (!c) return {t: CLAVE[d.f][0] + " " + CLAVE[d.f][1], g: tr("Respuesta rápida"), sm: d.sm, u: d.u, r: {cifra: CLAVE[d.f][0], texto: CLAVE[d.f][1] + ".", fuente}};
    // el indicador del perfil que más se parece a lo escrito (Aprender tiene matemática y lengua, el empleo su nivel y su variación)
    const parecido = e => tema.filter(w => st(e.lab + " " + e.det).includes(w)).length;
    const e = INDP.filter(x => x.id === d.f && x.d).reduce((a, b) => parecido(b) > parecido(a) ? b : a);
    const v = e.d.find(r => r.codigo_indec === c)?.[e.k];
    if (v == null) return null;
    const cifra = e.f(v), det = cifra.endsWith("%") ? e.det.replace(/^%\s*/, "") : e.det, nota = notaDist(e, c).replace(/\.$/, "");
    return {t: `${IDIOMA === "en" ? EN.nom(NOMBRES[c]) : NOMBRES[c]}: ${cifra} ${det}`, g: tr("Respuesta rápida"), sm: e.lab, u: d.u,
      r: {c, cifra, texto: `${det}${nota ? ` (${nota})` : ""}. ${tr("País")}: ${e.f(e.pais)}.`, fuente}};
  };
  const cuerpoResp = r => `<span>${r.c ? conBandera(r.c, NOMBRES[r.c]) + ": " : ""}<b>${esc(r.cifra)}</b> ${esc(r.texto)}</span>` +
    (r.fuente ? `<span class="busca-fuente">${esc(r.fuente)}</span>` : "");
  // la lista agrupada: los grupos en el orden de su mejor resultado y, adentro, por puntaje
  const pintar = (res, ds, base) => {
    const grupos = [];
    ds.forEach(d => { let g = grupos.find(x => x.n === d.g); if (!g) grupos.push(g = {n: d.g, ds: []}); g.ds.push(d); });
    let i = 0;
    res.innerHTML = grupos.map((g, k) => `<div role="group" aria-labelledby="${base}-g${k}"><p class="busca-grupo" id="${base}-g${k}" role="presentation">` +
      `${esc(IDIOMA === "en" ? EN.UI[g.n] || g.n : g.n)}</p>` + g.ds.map(d => opcion(d, `${base}-o${i++}`)).join("") + "</div>").join("");
  };
  const ejemplos = () => SITIO.ejemplos.filter(([id]) => paginaDe(id)).map(([id, q]) => ({t: q, g: tr("Preguntas de ejemplo"), u: ir(id, "#" + id)}));
  const buscar = (ent, res, est, base) => {
    const texto = ent.value.trim(), pal = st(texto).split(/\s+/).filter(Boolean);
    PAL = pal;
    if (!IDX) armar();
    if (!pal.length) {
      // sin texto, sugerencias: las preguntas de ejemplo y los artículos
      pintar(res, [...ejemplos(), ...IDX.filter(d => d.sm === "Artículo").slice(0, 4).map(d => ({...d, g: tr("Para empezar")}))], base);
      est.textContent = "";
      return;
    }
    const puntaje = (d, todas) => {
      const en = pal.filter(w => d.tt.includes(w) || d.xx.includes(w));
      if (todas ? en.length < pal.length : !en.length) return 0;
      return en.length * 3 + 2 * pal.filter(w => d.tt.includes(w)).length + (d.sec || 0);
    };
    let hall = IDX.map(d => ({d, p: puntaje(d, true)})).filter(r => r.p);
    // si ninguna entrada tiene todas las palabras ("salta empleo"), se muestran las que tienen alguna
    if (!hall.length) hall = IDX.map(d => ({d, p: puntaje(d, false)})).filter(r => r.p);
    hall = hall.sort((a, b) => b.p - a.p).slice(0, 8).map(r => r.d);
    // con las consultas con IA prendidas (SITIO.ia, docs/ia/CONSULTAS.md): lo escrito puede ir a esa página, donde queda escrito sin
    // enviarse. Con resultados, solo si parece una pregunta (tres palabras o más)
    const aIA = g => ({t: IDIOMA === "en" ? `Ask the data, in Spanish: “${texto}”` : `Preguntarles a los datos: «${texto}»`, g, u: "consulta-ia?q=" + encodeURIComponent(texto.slice(0, 400))});
    if (SITIO.ia && hall.length && pal.length >= 3) hall.push(aIA(tr("Consultas con IA")));
    const rr = respuesta(texto, hall);
    if (rr) hall.unshift(rr);
    if (hall.length) {
      pintar(res, hall, base);
      est.textContent = IDIOMA === "en" ? EN.f.buscaEstado(rr && rr.t, hall.length) : (rr ? `Respuesta rápida: ${rr.t}. ` : "") +
        (hall.length === 1 ? "1 resultado. Enter para abrirlo." : `${hall.length} resultados. Flechas para recorrerlos, Enter para abrir.`);
    } else {
      // nada coincide: tres caminos reales para seguir (el catálogo de datos filtra por lo escrito con ?q=)
      const g = IDIOMA === "en" ? `Nothing matches “${texto}”` : `Nada coincide con «${texto}»`;
      pintar(res, [{t: IDIOMA === "en" ? `Search for “${texto}” in the Data catalog` : `Buscar «${texto}» en el catálogo de datos`, g, u: "catalogo?q=" + encodeURIComponent(texto)},
                   ...(SITIO.ia ? [aIA(g)] : []), {t: tr("Ver todos los temas"), g, u: "./#secciones"}, ...ejemplos()], base);
      est.textContent = IDIOMA === "en" ? EN.f.buscaNada(g, SITIO.ia) : `${g}. La lista ofrece buscar en el catálogo de datos, ${SITIO.ia ? "preguntarles a los datos con IA, " : ""}ver los temas o abrir una pregunta de ejemplo.`;
    }
  };
  // el campo y su lista como combobox: las flechas marcan una opción (aria-activedescendant) sin sacar el foco del campo, Enter abre la
  // marcada o, si no hay ninguna, la primera
  const combo = (ent, res, est, base) => {
    Object.entries({role: "combobox", "aria-autocomplete": "list", "aria-controls": res.id, "aria-expanded": "false"}).forEach(([k, v]) => ent.setAttribute(k, v));
    // fuera del orden de Tab: Chrome vuelve parada de Tab a una caja con desplazamiento, y el foco se metía en la lista (paso 6)
    res.setAttribute("role", "listbox"); res.setAttribute("aria-label", tr("Resultados de la búsqueda")); res.setAttribute("tabindex", "-1");
    let activo = -1;
    const ops = () => [...res.querySelectorAll('[role="option"]')];
    const marcar = i => {
      const o = ops(); activo = i;
      o.forEach((x, k) => { x.setAttribute("aria-selected", String(k === i)); x.classList.toggle("activo", k === i); });
      if (o[i]) { ent.setAttribute("aria-activedescendant", o[i].id); o[i].scrollIntoView({block: "nearest"}); } else ent.removeAttribute("aria-activedescendant");
    };
    const mostrar = () => { buscar(ent, res, est, base); marcar(-1); ent.setAttribute("aria-expanded", String(ops().length > 0)); };
    const cerrado = () => { marcar(-1); ent.setAttribute("aria-expanded", "false"); est.textContent = ""; };
    ent.addEventListener("keydown", ev => {
      const o = ops();
      if ((ev.key === "ArrowDown" || ev.key === "ArrowUp") && o.length) {
        ev.preventDefault();
        marcar(ev.key === "ArrowDown" ? (activo + 1) % o.length : activo <= 0 ? o.length - 1 : activo - 1);
      } else if (ev.key === "Enter") { ev.preventDefault(); (o[activo] || o[0])?.click(); }
    });
    return {mostrar, cerrado};
  };
  const lupa = combo(ent, res, est, "bl");
  const abrir = () => {
    caja.hidden = false; btn.setAttribute("aria-expanded", "true");
    lupa.mostrar(); ent.focus({preventScroll: true});
  };
  const cerrar = volver => { btn.setAttribute("aria-expanded", "false"); caja.hidden = true; lupa.cerrado(); if (volver) btn.focus({preventScroll: true}); };
  btn.addEventListener("click", () => btn.getAttribute("aria-expanded") === "true" ? cerrar(true) : abrir());
  ent.addEventListener("input", lupa.mostrar);
  res.addEventListener("click", ev => { if (ev.target.closest("a")) cerrar(false); });
  // el atajo de la barra (rediseño de la navegación, 28 de noviembre de 2026): Ctrl K, y ⌘K en una Mac, abre y cierra el buscador desde
  // cualquier lugar, también desde un campo. La barra lo muestra con la tecla que corresponde
  const MAC = /Mac|iPhone|iPad/.test(navigator.userAgentData?.platform || navigator.platform || "");
  const atajo = btn.querySelector(".lupa-atajo");
  if (atajo && MAC) atajo.textContent = "⌘K";
  if (MAC) btn.setAttribute("aria-keyshortcuts", "Meta+K /");
  document.addEventListener("keydown", ev => {
    if ((MAC ? ev.metaKey : ev.ctrlKey) && !ev.altKey && !ev.shiftKey && ev.key.toLowerCase() === "k") {
      ev.preventDefault();
      if (caja.hidden) { MENUS.forEach(m => m.abierto() && m.cerrar(false)); abrir(); } else cerrar(true);
    }
    else if (ev.key === "Escape" && !caja.hidden) cerrar(true);
    else if (ev.key === "/" && caja.hidden && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "")) { ev.preventDefault(); abrir(); }
  });
  document.addEventListener("pointerdown", ev => { if (!caja.hidden && !caja.contains(ev.target) && !btn.contains(ev.target)) cerrar(false); });
  // salir con Tab la cierra (paso 6). Solo cuando el foco va a otro lugar conocido: en el celular tocar no siempre mueve el foco, y un
  // relatedTarget vacío no debe cerrarla antes de que llegue el toque
  caja.addEventListener("focusout", ev => { const a = ev.relatedTarget; if (!caja.hidden && a && !caja.contains(a) && a !== btn) cerrar(false); });
  // el buscador de la portada: compacto hasta que se toca o se llega con el teclado (pedido del autor, noviembre de 2026). La lista aparece
  // debajo del campo mientras se escribe. Escape borra lo escrito y lo cierra, con el foco en el campo: escribir lo vuelve a abrir. Sin
  // JavaScript, el formulario lleva al catálogo de datos
  const entP = document.getElementById("busca-portada"), resP = document.getElementById("busca-portada-res");
  const estP = document.getElementById("busca-portada-estado");
  if (entP && resP && estP) {
    const portada = combo(entP, resP, estP, "bp"), cajaP = entP.closest(".busca-portada");
    const cerrarP = () => { resP.hidden = true; resP.innerHTML = ""; portada.cerrado(); };
    const abrirP = () => cajaP.classList.add("abierta"), plegarP = () => { if (!entP.value) cajaP.classList.remove("abierta"); };
    // la lista va fija debajo del campo (la portada recorta lo que sobresale): se ubica al abrirla y al moverse la página
    const ubicarP = () => {
      const r = entP.getBoundingClientRect();
      Object.assign(resP.style, {left: r.left + "px", top: r.bottom + 6 + "px", width: r.width + "px", maxHeight: Math.max(160, innerHeight - r.bottom - 18) + "px"});
    };
    addEventListener("scroll", () => { if (!resP.hidden) ubicarP(); }, {passive: true});
    addEventListener("resize", () => { if (!resP.hidden) ubicarP(); });
    entP.addEventListener("focus", abrirP);
    entP.addEventListener("pointerdown", abrirP);
    // la lista se ubica de nuevo cuando el campo termina de abrirse
    cajaP.addEventListener("transitionend", () => { if (!resP.hidden) ubicarP(); });
    entP.addEventListener("input", () => { abrirP(); if (entP.value.trim()) { resP.hidden = false; portada.mostrar(); ubicarP(); } else cerrarP(); });
    entP.addEventListener("keydown", ev => { if (ev.key === "Escape") { entP.value = ""; cerrarP(); plegarP(); } });
    document.addEventListener("pointerdown", ev => { if (resP.contains(ev.target) || ev.target === entP) return; if (!resP.hidden) cerrarP(); plegarP(); });
    // salir del campo con Tab cierra la lista, que va fija y quedaba flotando (paso 6), y sin nada escrito pliega el campo
    entP.addEventListener("focusout", ev => { const a = ev.relatedTarget; if (a && resP.contains(a)) return; if (!resP.hidden && a) cerrarP(); plegarP(); });
  }
})();

/* aparición de cada tarjeta y de su gráfico al entrar en pantalla, una sola vez */
// Si entran varias juntas, cada una 50 ms después de la anterior (hasta 150). Las que ya se ven al llegar desde otra página
// no tienen entrada propia: entran con la página, para que no se sumen dos movimientos
const vistas = new IntersectionObserver(es => {
  let k = 0;
  es.forEach(en => {
    if (!en.isIntersecting) return;
    const f = en.target, retraso = LLEGADA.activa ? 0 : Math.min(k++, 3) * 50;
    if (LLEGADA.activa) f.classList.add("sin-entrada"); else f.style.setProperty("--retraso", retraso + "ms");
    f.classList.add("visto"); vistas.unobserve(f);
    setTimeout(() => {
      f.querySelectorAll(".grafico[data-g]").forEach(gr => { if (gr.offsetParent) DIB[gr.dataset.g](!REDUCIR && !LLEGADA.activa); });
      // "Descargar imagen" solo si la ficha tiene un gráfico: se mira después de dibujarlo
      const bi = f.querySelector(".accion.imagen"); if (bi) bi.hidden = !fuenteImagen(f);
    }, retraso);
  });
}, {threshold: .12, rootMargin: "0px 0px -8% 0px"});
document.querySelectorAll("article.ficha").forEach(f => vistas.observe(f));
// Al imprimir (plan de mejora, D1, 28 de octubre de 2026) las fichas que todavía no habían entrado en pantalla salían en blanco: antes de
// imprimir se muestran y se dibujan todas las de la página (en una con capítulos, las del capítulo a la vista), y cada una lleva su
// dirección para el pie de la hoja. Un gráfico que todavía tiene que bajar su tabla puede no llegar a la hoja
addEventListener("beforeprint", () => document.querySelectorAll("article.ficha").forEach(f => {
  if (!f.offsetParent) return;
  if (!f.classList.contains("visto")) { f.classList.add("visto", "sin-entrada"); vistas.unobserve(f); }
  f.querySelectorAll(".grafico[data-g]").forEach(gr => { if (gr.offsetParent && DIB[gr.dataset.g]) DIB[gr.dataset.g](false); });
  f.dataset.direccion = location.origin + location.pathname + location.search + "#" + f.id;
}));

/* La dirección con la vista de cada ficha (plan de mejora, F1, 28 de octubre de 2026, como ya hacían ?ix= y ?dx=): "Copiar enlace" suma a
   la dirección los botones de vista y los selectores de la ficha que no están como al llegar (trabajo.html?vista=desempleo:serie#f-desempleo),
   y al abrir esa dirección se vuelven a elegir. Un botón de vista se nombra por su data-g y un selector por su id (o su data-g). La pestaña
   de una ficha con vistas va con la dirección de su ficha vieja, que ya la abre */
const VISTA_INICIAL = new Map();
const controlesDe = f => [...f.querySelectorAll('.conmutador[data-g]:not(.pestanas):not([data-propio]), select[id], select[data-g]')];
const valorControl = c => c.matches("select") ? c.value : c.querySelector('button[aria-pressed="true"]')?.dataset.m;
const claveControl = c => c.matches("select") ? c.id || c.dataset.g : c.dataset.g;
function vistaDeFicha(f) {
  return controlesDe(f).filter(c => VISTA_INICIAL.has(c) && valorControl(c) != null && valorControl(c) !== VISTA_INICIAL.get(c))
    .map(c => claveControl(c) + ":" + encodeURIComponent(valorControl(c))).join(",");
}
document.querySelectorAll("article.ficha").forEach(f => controlesDe(f).forEach(c => VISTA_INICIAL.set(c, valorControl(c))));
(location.search.match(/[?&]vista=([^&#]*)/)?.[1] || "").split(",").forEach(par => {
  const i = par.indexOf(":"); if (i < 1) return;
  const k = par.slice(0, i), v = decodeURIComponent(par.slice(i + 1));
  const sel = document.getElementById(k)?.matches("select") ? document.getElementById(k) : document.querySelector(`select[data-g="${CSS.escape(k)}"]:not([id])`);
  if (sel) {
    if (sel.value !== v && [...sel.options].some(o => o.value === v)) { sel.value = v; sel.dispatchEvent(new Event("change")); }
    return;
  }
  document.querySelector(`.conmutador[data-g="${CSS.escape(k)}"]:not(.pestanas):not([data-propio]) button[data-m="${CSS.escape(v)}"]`)?.click();
});
// En los artículos se mira cada gráfico por separado (etapa 22): un artículo con varios gráficos es más alto que la pantalla, y en el
// celular el 12% del artículo no entraba nunca a la vista, así que sus gráficos no se dibujaban
const vistasG = new IntersectionObserver(es => es.forEach(en => {
  if (!en.isIntersecting) return;
  vistasG.unobserve(en.target);
  if (en.target.offsetParent) DIB[en.target.dataset.g](!REDUCIR && !LLEGADA.activa);
}), {threshold: .12, rootMargin: "0px 0px -8% 0px"});
document.querySelectorAll("article.nota .grafico[data-g]").forEach(gr => vistasG.observe(gr));
// En Dato por dato (etapa 33) cada pieza se dibuja al entrar en pantalla y queda marcada como vista, así se vuelve a dibujar al cambiar
// el ancho o la provincia, como las fichas
const vistasL = new IntersectionObserver(es => es.forEach(en => {
  if (!en.isIntersecting) return;
  const f = en.target; vistasL.unobserve(f); f.classList.add("visto");
  f.querySelectorAll(".grafico[data-g]").forEach(gr => { if (gr.offsetParent) DIB[gr.dataset.g](!REDUCIR && !LLEGADA.activa); });
}), {threshold: .12, rootMargin: "0px 0px -8% 0px"});
document.querySelectorAll(".lab-pieza").forEach(f => vistasL.observe(f));

/* navegación activa: la sección de esta página, en el menú y el pie, y en la barra su categoría (etapa 36: en Sector privado, "Economía") */
document.querySelectorAll(".menu-panel a, .pie-mapa a").forEach(a => a.setAttribute("aria-current", a.getAttribute("href") === SECCION));
// en la barra, el grupo de la página actual (etapa 39: en Sector privado, "Trabajo y economía")
document.querySelectorAll(".grupo-btn").forEach(b => b.setAttribute("aria-current", b.dataset.secs.split(" ").includes(SECCION)));
/* Provincia elegida: un indicador en la barra con su bandera, que lleva al perfil y la borra ("Ver todo el país").
   No la elige: eso se hace solo en provincia.html. También aparece al final de las migas. */
const CORTO_CHIP = {"Santiago del Estero": "Sgo. del Estero", "Tierra del Fuego": "T. del Fuego"};
const pintarChip = () => {
  const chip = document.getElementById("prov-chip"), nom = NOMBRES[prov];
  if (chip) {
    chip.hidden = !nom;
    if (nom) {
      document.getElementById("chip-bandera").src = `${RAIZ}datos/banderas/${prov}.png`;
      document.getElementById("chip-nom").textContent = CORTO_CHIP[nom] || (IDIOMA === "en" ? EN.corto(EN.nom(nom)) : nom);
      const a = document.getElementById("chip-prov");
      a.href = urlProv(prov);
      const nomL = IDIOMA === "en" ? EN.nom(nom) : nom;
      a.setAttribute("aria-label", IDIOMA === "en" ? `Selected province: ${nomL}. See its profile` : `Provincia elegida: ${nom}. Ver su perfil`);
      a.title = IDIOMA === "en" ? `${nomL}: see its profile` : `${nom}: ver su perfil`;
      document.getElementById("chip-borrar").setAttribute("aria-label", IDIOMA === "en" ? `Show all of Argentina instead of ${nomL}` : `Ver todo el país en lugar de ${nom}`);
    }
  }
  // en las migas, solo el nombre (etapa 30): la bandera de la provincia elegida va en la barra y en el título de su perfil
  document.querySelectorAll(".migas-prov").forEach(li => { li.hidden = !nom; li.textContent = nom ? (IDIOMA === "en" ? EN.nom(nom) : nom) : ""; });
};
pintarChip(); alCambiarProv.push(pintarChip);
document.getElementById("chip-borrar")?.addEventListener("click", () => {
  elegir("");
  // el foco no se pierde cuando el indicador desaparece (sin correr la página: la lupa está en la barra fija)
  document.getElementById("lupa-btn")?.focus({preventScroll: true});
});

/* contacto: aviso después de enviar el formulario (Netlify vuelve a esta página con ?enviado=1) */
// (con los formularios ocultos, desde el 23 de octubre de 2026, Contacto no tiene formulario y no hay nada que mostrar)
if (PAGINA === "contacto" && new URLSearchParams(location.search).has("enviado") && document.querySelector(".form-contacto")) {
  document.querySelector(".form-contacto").hidden = true;
  document.getElementById("form-gracias").hidden = false;
}
// y después de suscribirse desde el pie (?suscripto=1): el aviso en Contacto, debajo de su formulario, que sigue disponible
if (PAGINA === "contacto" && new URLSearchParams(location.search).has("suscripto") && document.getElementById("susc-gracias")) document.getElementById("susc-gracias").hidden = false;
// la suscripción del pie (11 de octubre de 2026, pedido del autor): con este código se envía a Netlify sin salir de la página. El botón
// cambia de texto en su lugar ("Enviando", "Anotado") y queda ocupado (aria-busy) sin perder el foco. Si el envío falla, o el sitio no está
// en Netlify, lo dice y deja probar de nuevo. Sin este código, el formulario se envía como siempre y vuelve a Contacto con ?suscripto=1
document.querySelectorAll("form.form-suscripcion").forEach(form => {
  const boton = form.querySelector(".susc-boton"), estado = form.querySelector(".susc-estado"), correo = form.querySelector("input[type=email]");
  const poner = e => { form.querySelectorAll(".susc-e").forEach(x => x.classList.toggle("activa", x.dataset.e === e)); boton.dataset.estado = e; };
  form.addEventListener("submit", async ev => {
    ev.preventDefault();
    if (boton.getAttribute("aria-busy") === "true" || boton.dataset.estado === "ok") return;
    boton.setAttribute("aria-busy", "true");
    poner("envia");
    estado.textContent = "";
    try {
      const r = await fetch("/", {method: "POST", headers: {"Content-Type": "application/x-www-form-urlencoded"}, body: new URLSearchParams(new FormData(form)).toString()});
      if (!r.ok) throw new Error(r.status);
      poner("ok");
      correo.readOnly = true;
      boton.setAttribute("aria-disabled", "true");
      estado.textContent = "Listo, tu correo quedó anotado.";
    } catch {
      poner("listo");
      estado.textContent = "No se pudo enviar. Probá de nuevo en un rato.";
    }
    boton.removeAttribute("aria-busy");
  });
});

/* la barra superior es azul sobre la portada y clara en el resto */
const barra = document.querySelector(".barra");
if (PAGINA === "inicio" && document.querySelector(".portada"))
  new IntersectionObserver(([en]) => barra.classList.toggle("clara", !en.isIntersecting && en.boundingClientRect.top < 0), {rootMargin: "-80px 0px 0px 0px"})
    .observe(document.querySelector(".portada"));
else barra.classList.add("clara");
if (!REDUCIR) {
  let ultimo = scrollY, pendiente = false;
  addEventListener("scroll", () => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => {
      pendiente = false;
      const y = scrollY, d = y - ultimo;
      if (Math.abs(d) < 6) return;
      // con un menú o el buscador abiertos la barra no cambia
      if (!barra.querySelector('[aria-expanded="true"]')) barra.classList.toggle("compacta", d > 0 && y > 120);
      ultimo = y;
    });
  }, {passive: true});
}

/* Paneles (Secciones, buscador, provincia): abiertos con el teclado aparecen sin animación */
addEventListener("keydown", () => document.documentElement.classList.add("teclado"), true);
addEventListener("pointerdown", () => document.documentElement.classList.remove("teclado"), true);

/* enlaces compartidos del tipo salud.html#f-mortalidad?prov=30: llevar a la ficha */
if (location.hash.includes("?")) {
  const destino = document.getElementById(location.hash.slice(1).split("?")[0]);
  if (destino) requestAnimationFrame(() => destino.scrollIntoView());
}

parte("inicio");  // el mapa de la portada: scripts/partes/inicio.js
parte("efemerides");  // el zócalo de efemérides de la portada: scripts/partes/efemerides.js
parte("constitucion");  // el libro de la Constitución, en Instituciones políticas: scripts/partes/constitucion.js
// la historia de la provincia elegida en Tu provincia (11 de octubre de 2026): los 24 bloques los escribe el constructor, ocultos
const mostrarHistoria = () => document.querySelectorAll("#prov-historia .ph, .prov-linea").forEach(a => { a.hidden = a.dataset.c !== prov; });
if (document.getElementById("prov-historia")) { mostrarHistoria(); alCambiarProv.push(mostrarHistoria); }


parte("catalogo");  // el Catálogo de datos: scripts/partes/catalogo.js

/* primer dibujo y redibujo al cambiar el ancho */
const redibujar = () => { dibujarTodo(); PERFIL_PROV.tiras(); PERFIL_PROV.pintar(false); tablaAreas(); };
redibujar();
atar(document.body);
vigiaTextos.observe(document.body, {subtree: true, childList: true, characterData: true});
let ancho = document.documentElement.clientWidth, espera;
new ResizeObserver(() => {
  const w = document.documentElement.clientWidth;
  if (w === ancho) return;
  ancho = w; clearTimeout(espera); espera = setTimeout(redibujar, 150);
}).observe(document.body);
arrancado = true;
