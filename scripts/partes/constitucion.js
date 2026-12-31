// Parte de datina.js de Instituciones políticas: el libro de la Constitución, en su capítulo (#g-constitucion). 31 de diciembre de 2026, maqueta
// elegida por el autor: "Los originales". 03 la publica en sitio/partes/constitucion.js y la pide solo esa página (PARTE_EN). Los estilos están en
// scripts/constitucion.css. Lo que dice cada versión (nombre, fecha, cambios y tapa) está escrito en el HTML por scripts/constitucion_sitio.py:
// sin JavaScript se lee como una lista, y acá se pasa a las hojas del libro. Los textos completos se piden al abrirlos, uno por versión.
// Detalle: docs/roadmap/CONSTITUCION.md
window.DATINA_PARTES = window.DATINA_PARTES || {};
window.DATINA_PARTES["constitucion"] = () => {
const L = textosDe("constitucion", {
  libro: "Libro. Las flechas del teclado pasan las hojas",
  versiones: "Versiones de la Constitución", anterior: "Anterior", siguiente: "Siguiente", ir: "Ir a una hoja", hojaAnterior: "Hoja anterior", hojaSiguiente: "Hoja siguiente",
  titulo: "Constitución Nacional", bajada: "La tapa y el documento original de cada versión, de 1853 a 1994, y qué cambió en cada una.",
  indice: "Índice", siete: "Siete versiones", establecio: "Qué estableció", cambio: "Qué cambió", sumo: "El artículo que se sumó",
  leer: "Leer el texto completo", volver: "Volver a los originales", irA: "Ir a", preambulo: "Preámbulo", portada: "Portada y preámbulo",
  grande: "Ver más grande", cerrar: "Cerrar", documento: "Documento original",
  altTapa: y => `Tapa histórica de la Constitución, versión de ${y}`,
  altDoc: y => `Primera página del documento original de ${y}`,
  cuenta: (a, b, total, arts, uno) => (a === b ? `Página ${a}` : `Páginas ${a} y ${b}`) + ` de ${total}` +
    (arts.length ? (uno ? "\n" : ", ") + (arts.length > 1 ? `artículos ${arts[0]} a ${arts.at(-1)}` : `artículo ${arts[0]}`) : ""),
  tituloTexto: "¿Qué dice la Constitución?",
  subTexto: "Texto completo de cada versión, artículo por artículo, de 1853 a 1994",
  aviso: "",
  falla: "No se pudo cargar el texto. Probá de nuevo en un rato.",
});
const sec = document.getElementById("constitucion");
if (!sec) return;
sec.classList.add("arma");   // la lista se guarda, y vuelve si el libro no se puede armar
const montar = () => {
const ESP = IDIOMA === "en" ? ' lang="es"' : "";   // el texto legal queda en castellano en las dos ediciones
const q = s => sec.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"})[c]);
const QU = matchMedia("(prefers-reduced-motion:reduce)"), N = 8;   // N: en cuántas tiras se curva la hoja
// lo de cada versión, del HTML
const V = {}, AN = [];
sec.querySelectorAll(".cons-ver").forEach(v => {
  const y = v.dataset.y, h = s => v.querySelector(s)?.innerHTML || "";
  AN.push(y);
  V[y] = {t: h("h3"), f: h(".cons-fe"), r: h(".cons-r"), n: h(".cons-no"), tapa: h(".cons-pie"), c: [...v.querySelectorAll("dl > div")].map(d => [d.querySelector("dt").innerHTML, d.querySelector("dd").innerHTML]),
    img: v.dataset.img ? JSON.parse(v.dataset.img) : {}};
});
const BIS = JSON.parse(q(".cons-14bis").textContent);
const foto = (y, k) => `${RAIZ}img/constitucion/${k}_${y}.webp?v=${V[y].img[k]}`;

q(".cons-hoja").insertAdjacentHTML("beforeend", `<div class="cons-man" hidden></div>
<div class="cons-an" role="group" aria-label="${L.versiones}"></div>
<div class="cons-marco"><div class="cons-libro" tabindex="0" role="group" aria-label="${L.libro}"><i class="canto i"></i><i class="canto d"></i><div class="fija izq"></div><div class="fija der"></div><div class="vuela" aria-hidden="true"></div>
<button class="zona i" type="button" tabindex="-1" aria-label="${L.hojaAnterior}"></button><button class="zona d" type="button" tabindex="-1" aria-label="${L.hojaSiguiente}"></button></div></div>
<div class="cons-na"><button class="boton" type="button" data-n="ant">${L.anterior}</button><div class="me"><input type="range" min="0" value="0" aria-label="${L.ir}"><span aria-live="polite"></span></div><button class="boton" type="button" data-n="sig">${L.siguiente}</button></div>
<p class="cons-aviso" role="status" hidden></p>
<dialog class="cons-dl" aria-label="${L.documento}"><form method="dialog"><button class="boton">${L.cerrar}</button></form><img alt=""></dialog>
<div class="cons-mide pg" aria-hidden="true"><div class="cu"></div></div>`);
sec.classList.add("con-libro");
const libro = q(".cons-libro"), marco = q(".cons-marco"), SL = q(".fija.izq"), SR = q(".fija.der"), ES = q(".vuela"), ZI = q(".zona.i"), ZD = q(".zona.d"), man = q(".cons-man"), an = q(".cons-an"),
  ant = q('[data-n="ant"]'), sig = q('[data-n="sig"]'), ra = q(".cons-na input"), cua = q(".me span"), aviso = q(".cons-aviso"), tit = q(".cons-tit"), sub = q(".cons-sub"), nota = q(".cons-nota");
const DE_ENTRADA = [tit.textContent, sub.textContent];
let leyendo = null, P = [], marcas = [], cur = 0, uno = false, w = 0, h = 0, hojas = [], raf = 0;
const TEXTO = {};

/* ---------- armar las páginas: cada texto se parte donde se termina la hoja ---------- */
const mide = q(".cons-mide"), mcu = mide.firstElementChild;
let resto = 0;   // lo que ocupan el margen, el encabezado y el número de la página
const pinta = (b, i, j) => {
  if (b.t === "h") return `<h3 class="t"${ESP}>${b.k ? `<small>${esc(b.k)}</small>` : ""}${esc(b.x)}</h3>`;
  if (b.t === "html") return b.x;
  const cab = b.t === "a" && !i;
  return `<p${ESP} class="${cab ? "a" : b.c || ""}">${cab ? `<span class="nro">Artículo ${b.n}</span>` : ""}${esc(b.w.slice(i, j).join(" "))}</p>`;
};
const partir = bloques => {
  const alto = h - resto, out = [];
  let act = [], html = "", cap = "";
  const cierra = () => {
    const cola = [];   // un título nunca queda solo al pie de una hoja
    while (act.length > 1 && act.at(-1).b.t === "h") cola.unshift(act.pop());
    out.push({html: act.map(a => a.s).join(""), arts: act.filter(a => a.b.t === "a" && !a.i).map(a => a.b.n), cap, caps: act.filter(a => a.b.t === "h").map(a => a.b)});
    act = cola; html = cola.map(a => a.s).join("");
  };
  const cabe = s => { mcu.innerHTML = html + s; return mcu.offsetHeight <= alto; };
  for (const b of bloques) {
    const entero = b.t === "h" || b.t === "html";
    if (!entero) b.w = b.x.split(" ");
    const largo = entero ? 1 : b.w.length;
    let i = 0;
    while (i < largo) {
      let s = pinta(b, i, largo);
      if (cabe(s)) { act.push({b, s, i}); html += s; break; }
      let lo = 0, hi = largo - i;
      if (!entero) while (lo < hi) { const m = lo + hi + 1 >> 1; if (cabe(pinta(b, i, i + m))) lo = m; else hi = m - 1; }
      if (lo > 15 && largo - i - lo < 4) lo = largo - i - 4;   // ni tres palabras solas en la hoja que sigue
      if (lo < 12) { if (act.some(a => a.b.t !== "h")) { cierra(); continue; } lo = Math.max(lo, 1); }
      s = pinta(b, i, i + lo); act.push({b, s, i}); html += s; i += lo; cierra();
    }
    if (b.t === "h" && !/^(Primera|Segunda) parte|Parte segunda/.test(b.k || b.x)) cap = b.x;
  }
  if (act.length) cierra();
  return out;
};
const pag = (cu, o = {}) => ({...o, s: n => `<div class="pg${n % 2 ? "" : " zq"} ${o.c || ""}">${o.cab ? `<div class="cab"><span>${o.cab[0]}</span><span${o.es ? ESP : ""}>${o.cab[1] || ""}</span></div>` : ""}${cu}${o.c ? "" : `<div class="num">${n + 1}</div>`}</div>`});
const cubierta = y => pag(`<figure><img src="${foto(y, "tapa")}" alt="${L.altTapa(y)}" draggable="false"><figcaption>${V[y].tapa}</figcaption></figure>`, {c: "tapa ej"});
const vacia = cab => pag('<div class="cu"></div>', cab ? {cab} : {});
const armaTexto = () => {
  const T = TEXTO[leyendo], y = leyendo;
  marcas = [];
  P = [cubierta(y), ...partir([{t: "html", x: `<h3 class="t">${L.preambulo}</h3>`}, {t: "p", c: "pre", x: T.pre}]).map(p => pag(`<div class="cu">${p.html}</div>`, {cab: [y, L.preambulo]}))];
  if (!uno && P.length % 2) P.push(vacia());
  const bl = T.b.flatMap(b => b.t === "f" ? b.x.map(x => ({t: "html", x: `<p class="firmas"${ESP}>${esc(x)}</p>`})) : [{...b}]);
  for (const p of partir(bl)) {
    for (const c of p.caps) marcas.push([P.length, (c.k && !/^(Primera|Segunda)$/.test(c.k) ? c.k + ". " : "") + c.x]);
    P.push(pag(`<div class="cu">${p.html}</div>`, {cab: [y, esc(p.cap)], arts: p.arts, es: 1}));
  }
};
const armaOriginales = () => {
  marcas = [[0, ""]];
  P = [pag(`<div><h3 class="gr">${L.titulo}</h3></div><div><hr><p>${L.bajada}</p></div>`, {c: "tapa"}),
    pag(`<ol class="ind">${AN.map(y => `<li><button type="button" data-y="${y}"><img src="${foto(y, "mini")}" alt=""><b>${y}</b><span>${V[y].r}</span></button></li>`).join("")}</ol>`, {cab: [L.indice, L.siete]})];
  for (const y of AN) {
    const v = V[y], cab = [y, y === AN[0] ? L.establecio : L.cambio];
    marcas.push([P.length, y]);
    if (!uno) P.push(pag(`<b>${y}</b><div><h3>${v.t}</h3><hr><p>${v.r}</p><p>${v.f}</p></div>`, {c: "anio"}));
    P.push(cubierta(y));
    // de 1957 no hay un documento con imagen: va el artículo que se sumó, el 14 bis
    if (!v.img.documento) {
      mcu.className = "cu gran";
      const bis = partir(BIS.map(b => ({...b})));
      P.push(...(uno ? bis : bis.slice(0, 1)).map(p => pag(`<div class="cu gran">${p.html}</div>`, {cab: [y, L.sumo]})));
    } else P.push(pag(`<img src="${foto(y, "documento")}" alt="${L.altDoc(y)}" draggable="false"><button class="boton" type="button" data-g="${y}">${L.grande}</button>`, {c: "foto"}));
    mcu.className = "cu ref";
    const R = [`<h3>${v.t}</h3><p class="fe">${v.f}</p>`, ...v.c.map(([a, b]) => `<dl><dt>${a}</dt><dd>${b}</dd></dl>`), v.n && `<p class="no">${v.n}</p>`,
      `<button class="boton" type="button" data-l="${y}">${L.leer}</button>`].filter(Boolean).map(x => ({t: "html", x}));
    P.push(...partir(R).map(p => pag(`<div class="cu ref">${p.html}</div>`, {cab})));
    mcu.className = "cu";
    if (!uno && P.length % 2) P.push(vacia(cab));
  }
};

/* ---------- el libro ---------- */
const pas = () => uno ? 1 : 2, ult = () => Math.ceil(P.length / pas()) - 1, html = n => P[n] ? P[n].s(n) : `<div class="pg${n % 2 ? "" : " zq"}"></div>`;
const iz = i => uno ? '<div class="pg"></div>' : html(2 * i), de = i => uno ? html(i) : html(2 * i + 1);
// la hoja se curva: el borde libre va adelante del lomo
const luz = l => {
  const K = .3, W = w / N;
  let previo = 0, an2 = 0;
  for (let k = 0; k < N; k++) {
    const u = Math.min(1, Math.max(0, l.t * (1 + K) - K * (1 - k / (N - 1)))), a = -180 * u, g = .24 * Math.sin(u * Math.PI);
    l.ti[k].style.transform = `translate3d(${k ? W : 0}px,0,0) rotateY(${a - previo}deg)`; previo = a;
    l.so[k][0].style.opacity = l.so[k][2].style.opacity = (g + (k ? an2 : g)) / 2;
    if (k) l.so[k - 1][1].style.opacity = l.so[k - 1][3].style.opacity = (g + an2) / 2;
    if (k === N - 1) l.so[k][1].style.opacity = l.so[k][3].style.opacity = g;
    an2 = g;
    if (uno) l.ti[k].children[1].style.opacity = Math.max(0, 1 - Math.max(0, l.t - .5) * 5);
  }
};
const crea = (lo, hi, t, goal) => {
  const e = document.createElement("div"), f = de(lo), b = iz(hi), W = w / N, l = {lo, hi, t, v: 0, goal, e, ti: [], so: [], k: 115, c: 20.5};
  e.className = "hoja";
  let pa = e;
  for (let k = 0; k < N; k++) {
    const d = document.createElement("div");
    d.className = "tira";
    d.innerHTML = `<div class="haz a">${f}<i class="som"></i><i class="som z"></i></div><div class="haz b">${b}<i class="som"></i><i class="som z"></i></div>`;
    d.children[0].firstElementChild.style.left = -k * W + "px"; d.children[1].firstElementChild.style.left = -(w - (k + 1) * W) + "px";
    pa.append(d); pa = d; l.ti.push(d); l.so.push([...d.querySelectorAll(".som")]);
  }
  luz(l); ES.append(e); hojas.push(l);
  if (t < .5) SR.innerHTML = de(hi); else SL.innerHTML = iz(lo);
  return l;
};
const cae = l => { if (l.goal > .5) SL.innerHTML = iz(l.hi); else SR.innerHTML = de(l.lo); l.e.remove(); hojas.splice(hojas.indexOf(l), 1); };
const quieta = () => { for (const l of hojas) l.e.remove(); hojas = []; SL.innerHTML = iz(cur); SR.innerHTML = de(cur); };
let ta = 0;
const paso = ahora => {
  const dt = Math.min(.032, (ahora - ta) / 1000 || .016);
  ta = ahora;
  for (const l of [...hojas]) {
    if (l.mano) continue;
    for (let n = 0; n < 4; n++) { l.v += (-l.k * (l.t - l.goal) - l.c * l.v) * dt / 4; l.t += l.v * dt / 4; }
    l.t = Math.min(1, Math.max(0, l.t));
    if (Math.abs(l.t - l.goal) < .004 && Math.abs(l.v) < .06) { l.t = l.goal; l.v = 0; luz(l); if (l.goal === 0 || l.goal === 1) cae(l); } else luz(l);
  }
  raf = hojas.some(l => !l.mano && (l.t !== l.goal || l.v)) ? requestAnimationFrame(paso) : 0;
};
const anda = () => { if (!raf) { ta = performance.now(); raf = requestAnimationFrame(paso); } };
const estado = () => {
  const u = ult(), f = u ? cur / u : 0, n = cur * pas() + 1, z = Math.min(P.length, n + pas() - 1);
  q(".canto.i").style.transform = `scaleX(${.15 + .85 * f})`; q(".canto.d").style.transform = `scaleX(${1 - .85 * f})`;
  // el botón que se apaga suelta el foco: pasa al libro, que sigue con las flechas del teclado
  if ((!cur && document.activeElement === ant) || (cur === u && document.activeElement === sig)) libro.focus({preventScroll: true});
  ant.disabled = ZI.disabled = !cur; sig.disabled = ZD.disabled = cur === u;
  ra.max = u; ra.value = cur;
  cua.textContent = L.cuenta(n, z, P.length, P.slice(cur * pas(), cur * pas() + pas()).flatMap(p => p.arts || []), uno);
  ra.setAttribute("aria-valuetext", cua.textContent);
  let m = -1;
  marcas.forEach(([p], i) => { if (p <= cur * pas() + pas() - 1) m = i; });
  const s = man.querySelector("select"); if (s) s.value = m;
  if (!leyendo) an.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(m > 0 && marcas[m][1] === b.dataset.y)));
};
const va = (j, o = {}) => {
  j = Math.max(0, Math.min(ult(), j));
  if (j === cur) { for (const l of hojas) if (l.asoma) { l.goal = l.t < .5 ? 0 : 1; l.asoma = 0; } anda(); return; }
  const ad = j > cur, lo = Math.min(cur, j), hi = Math.max(cur, j), antes = cur;
  cur = j; estado();
  if (o.seco) return quieta();
  if (QU.matches) { quieta(); for (const e of [SL, SR]) e.animate([{opacity: 0}, {opacity: 1}], {duration: 150}); return; }
  let l = hojas.at(-1);
  if (l && l.lo === lo && l.hi === hi) { l.goal = ad ? 1 : 0; l.asoma = 0; }
  else {
    if (hojas.some(x => x.asoma || (x.goal > .5) !== ad) || hojas.length > 3) { cur = antes; quieta(); cur = j; }
    l = crea(lo, hi, ad ? 0 : 1, ad ? 1 : 0);
  }
  if (o.tecla) { l.k = 230; l.c = 29; } else { l.k = 115; l.c = 20.5; }
  anda();
};
const hojaDe = p => Math.floor(p / pas()), hojaDeAnio = y => hojaDe(marcas.find(m => m[1] === y)[0]);

/* el borde se levanta al acercar el mouse, y se arrastra */
const asoma = ad => {
  if (QU.matches || hojas.length || (ad ? cur === ult() : !cur)) return;
  const l = ad ? crea(cur, cur + 1, 0, .075) : crea(cur - 1, cur, 1, .925);
  l.asoma = 1; anda();
};
const suelta = () => { for (const l of hojas) if (l.asoma && !l.mano) { l.asoma = 0; l.goal = l.t < .5 ? 0 : 1; } anda(); };
let ag = null;
for (const [z, ad] of [[ZD, 1], [ZI, 0]]) {
  z.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") asoma(ad); });
  z.addEventListener("pointerleave", () => { if (!ag) suelta(); });
}
const xx = e => { const r = SR.getBoundingClientRect(); return (e.clientX - r.left) / w; };
libro.addEventListener("pointerdown", e => {
  const z = e.target.closest(".zona");
  if (e.button || e.target.closest("button:not(.zona)") || (e.pointerType === "mouse" && !z)) return;
  ag = {x: e.clientX, y: e.clientY, ad: z ? z === ZD ? 1 : 0 : null, z, id: e.pointerId, ti: performance.now(), pv: 0};
});
addEventListener("pointermove", e => {
  if (!ag || e.pointerId !== ag.id) return;
  const dx = e.clientX - ag.x;
  if (!ag.l) {
    if (Math.abs(dx) < 8 || ag.no) return;
    if (Math.abs(e.clientY - ag.y) > Math.abs(dx)) { ag = null; suelta(); return; }
    const ad = dx < 0 ? 1 : 0;
    if (QU.matches || (ad ? cur === ult() : !cur)) { ag.no = 1; return; }
    let l = hojas.at(-1);
    const lo = ad ? cur : cur - 1, hi = lo + 1;
    if (!(l && l.lo === lo && l.hi === hi)) { quieta(); l = crea(lo, hi, ad ? 0 : 1, ad ? 0 : 1); }
    l.mano = 1; l.asoma = 0; ag.l = l; ag.ad = ad; ag.b = Math.cos(l.t * Math.PI) - xx(e);
  }
  const l = ag.l, t = Math.acos(Math.max(-1, Math.min(1, xx(e) + ag.b))) / Math.PI, n = performance.now();
  ag.pv = .6 * ag.pv + .4 * (t - l.t) / Math.max(.004, (n - ag.ti) / 1000);
  ag.ti = n; l.t = t; luz(l);
});
const fin = e => {
  if (!ag || e.pointerId !== ag.id) return;
  const g = ag;
  ag = null;
  if (!g.l) {
    if (e.type === "pointerup" && g.z && !g.no && Math.abs(e.clientX - g.x) < 8) {
      if (hojas.some(l => l.asoma)) quieta();
      // el borde tapa parte de los botones de la hoja: si abajo hay uno, el toque es para él
      const bajo = document.elementsFromPoint(e.clientX, e.clientY).map(x => x.closest(".fija button")).find(Boolean);
      if (bajo) bajo.click(); else va(cur + (g.z === ZD ? 1 : -1));
    }
    return;
  }
  const l = g.l, si = e.type === "pointerup" && (Math.abs(g.pv) > .9 ? g.pv > 0 : g.ad ? l.t > .3 : l.t > .7);
  l.mano = 0; l.goal = si ? 1 : 0; l.v = Math.max(-4, Math.min(4, g.pv)); l.k = 115; l.c = 20.5;
  cur = si ? l.hi : l.lo; estado(); anda();
};
addEventListener("pointerup", fin); addEventListener("pointercancel", fin);
ant.onclick = () => va(cur - 1); sig.onclick = () => va(cur + 1); ra.oninput = () => va(+ra.value, {seco: 1});
libro.addEventListener("keydown", e => {
  const d = {ArrowRight: cur + 1, PageDown: cur + 1, ArrowLeft: cur - 1, PageUp: cur - 1, Home: 0, End: ult()}[e.key];
  if (d == null || e.ctrlKey || e.metaKey || e.altKey) return;
  e.preventDefault(); va(d, {tecla: 1});
  // si el foco estaba en un botón de la hoja que se fue, vuelve al libro
  if (!libro.contains(document.activeElement)) libro.focus({preventScroll: true});
});
libro.addEventListener("click", e => {
  const y = e.target.closest("[data-y]"), g = e.target.closest("[data-g]"), l = e.target.closest("[data-l]");
  if (l) abrir(l.dataset.l);
  if (y) { va(hojaDeAnio(y.dataset.y)); libro.focus({preventScroll: true}); }
  if (g) {
    const d = q(".cons-dl"), i = d.querySelector("img");
    i.src = foto(g.dataset.g, "documento"); i.alt = L.altDoc(g.dataset.g);
    d.showModal();
  }
});

/* ---------- tamaño y opciones ---------- */
const medir = () => {
  const W = marco.clientWidth;
  uno = W < 700;
  sec.classList.toggle("uno", uno);
  w = uno ? Math.floor((W - 12) / N) * N : Math.min(520, Math.floor((W - 20) / 2 / N) * N);
  h = uno ? Math.max(612, Math.min(620, Math.round(w * 1.62))) : Math.max(600, Math.round(w * 1.43));
  sec.style.setProperty("--w", w + "px"); sec.style.setProperty("--h", h + "px"); sec.style.setProperty("--s", w / N + "px");
  const c = getComputedStyle(mide);
  resto = parseFloat(c.paddingTop) + parseFloat(c.paddingBottom) + 27 + 24;
  mcu.style.width = w - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) + "px";
};
const armar = (en = 0) => {
  medir(); (leyendo ? armaTexto : armaOriginales)();
  cur = Math.min(ult(), hojaDe(en)); quieta();
  const s = man.querySelector("select");
  if (s) s.innerHTML = `<option value="-1">${L.portada}</option>` + marcas.map((m, i) => `<option value="${i}"${ESP}>${esc(m[1])}</option>`).join("");
  estado();
};
const mostrar = (en = 0) => {
  [tit.textContent, sub.textContent] = leyendo ? [L.tituloTexto, L.subTexto] : DE_ENTRADA;
  man.hidden = !leyendo;
  if (leyendo && !man.firstChild) man.innerHTML = `<button class="boton" type="button">${L.volver}</button><label>${L.irA}<select></select></label>`;
  aviso.textContent = leyendo ? L.aviso : ""; aviso.hidden = !aviso.textContent;
  an.innerHTML = AN.map(y => `<button type="button" data-y="${y}" aria-pressed="${y === leyendo}">${y}</button>`).join("");
  armar(en);
};
let pedido = 0;
const abrir = async y => {
  const n = ++pedido;
  try {
    if (!TEXTO[y]) {
      const r = await fetch(`${RAIZ}datos/constitucion/${y}.json`);
      if (!r.ok) throw new Error(r.status);
      TEXTO[y] = await r.json();
    }
  } catch { if (n === pedido) { aviso.textContent = L.falla; aviso.hidden = false; } return; }
  if (n !== pedido) return;
  leyendo = y; mostrar();
  if (!an.contains(document.activeElement)) libro.focus({preventScroll: true});
  an.querySelector(`[data-y="${y}"]`).setAttribute("aria-pressed", "true");
};
an.onclick = e => {
  const b = e.target.closest("button"); if (!b) return;
  if (!leyendo) return va(hojaDeAnio(b.dataset.y));
  abrir(b.dataset.y).then(() => an.querySelector(`[data-y="${b.dataset.y}"]`)?.focus({preventScroll: true}));
};
man.addEventListener("click", e => {
  if (!e.target.closest("button")) return;
  const y = leyendo;
  pedido++; leyendo = null; mostrar(); va(hojaDeAnio(y), {seco: 1}); libro.focus({preventScroll: true});
});
man.addEventListener("change", e => va(e.target.value < 0 ? 0 : hojaDe(marcas[e.target.value][0])));
// al cambiar el ancho (también al plegar el menú del costado), el libro se arma de nuevo en la misma parte
let espera;
new ResizeObserver(() => {
  clearTimeout(espera);
  espera = setTimeout(() => {
    const W = marco.clientWidth; if (!W) return;   // el capítulo no se ve
    if (W - 20 < w * pas() - 1 || Math.abs(W - w * pas()) > 40 && (uno !== W < 700 || uno || w < 520)) armar(cur * pas());
  }, 120);
}).observe(marco);
mostrar();
};
// se arma la primera vez que el capítulo está a la vista: oculto no se puede medir. Si algo falla queda la lista, que está en el HTML
const vista = new IntersectionObserver(es => {
  if (!es.some(e => e.isIntersecting)) return;
  vista.disconnect();
  document.fonts.ready.then(() => { try { montar(); } catch (e) { sec.classList.remove("con-libro", "arma"); throw e; } });
}, {rootMargin: "300px"});
vista.observe(sec);
};
