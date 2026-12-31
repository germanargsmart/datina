// Parte de datina.js de la portada: el zócalo de efemérides, la cinta que corre al pie del bloque azul con lo que pasó un día como hoy (31 de
// diciembre de 2026, maqueta elegida por el autor: "Letras y línea", "Más baja"). 03 la publica en sitio/partes/efemerides.js y la pide solo la
// portada (PARTE_EN). datina.js la corre con parte("efemerides"). Los estilos están en scripts/portada-b.css (.ef) y los datos, en
// datos/manual/efemerides.csv: 03 los publica un archivo por mes (scripts/efemerides_sitio.py). Detalle: docs/roadmap/EFEMERIDES.md
window.DATINA_PARTES = window.DATINA_PARTES || {};
window.DATINA_PARTES["efemerides"] = () => {
const L = textosDe("efemerides", {
  mes: "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split(" "),
  dia: (d, mes) => `${d} de ${mes}`,
  hace: n => n < 1 ? "Este año" : `Hace ${n} ${n > 1 ? "años" : "año"}`,
  pista: dia => `Efemérides del ${dia}. Con las flechas se pasa de una a otra`,
  pausar: "Pausar las efemérides",
  reanudar: "Reanudar las efemérides",
});
const z = document.getElementById("efemerides");
if (!z) return;
const quieto = matchMedia("(prefers-reduced-motion:reduce)");
const SOL = '<svg viewBox="0 0 34 34" aria-hidden="true">' + Array.from({length: 16}, (_, i) =>
  `<path d="M15.4 9.5L17 ${i % 2 ? 3.2 : .8}l1.6 ${i % 2 ? 6.3 : 8.7}z" transform="rotate(${i * 22.5} 17 17)"/>`).join("") + '<circle cx="17" cy="17" r="7.4"/></svg>';
const BASE = 38;   // píxeles por segundo
const txt = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"})[c]);

// el día de la Argentina, no el de la computadora de quien mira
const hoyArg = () => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", {timeZone: "America/Argentina/Buenos_Aires", year: "numeric", month: "2-digit", day: "2-digit"})
    .formatToParts(new Date()).map(x => [x.type, x.value]));
  return {anio: +p.year, mes: p.month, dia: p.day};
};
let hoy = null, paro = false, encima = false, foco = false, lleva = null, anim = null, w = 0, cuadro = 0, espera = 0, primera = true, es = null;

/* la velocidad va siempre desde la que tiene a la que le toca: se puede interrumpir en cualquier momento. Frena en unos 250 ms (respuesta
   a la persona) y arranca en alrededor de un segundo (nadie espera eso) */
const meta = () => paro || encima || foco ? 0 : 1;
const andar = tau => {
  cancelAnimationFrame(cuadro);
  let t0 = performance.now();
  const paso = t => {
    if (!anim || lleva) return;
    const m = meta(), k = 1 - Math.exp(-Math.max(0, t - t0) / (tau || (m ? 320 : 80)));
    t0 = t;
    const r = anim.playbackRate + (m - anim.playbackRate) * k, fin = Math.abs(m - r) < .01;
    anim.playbackRate = fin ? m : r;
    if (!fin) cuadro = requestAnimationFrame(paso);
  };
  cuadro = requestAnimationFrame(paso);
};
const dur = () => w / BASE * 1000, x = () => anim.currentTime % dur() / dur() * w;
const ponerEn = p => { anim.currentTime = dur() * 1000 + p / BASE * 1000; };
const frenar = () => { clearTimeout(espera); cancelAnimationFrame(cuadro); anim.playbackRate = 0; };

/* la luz sobre un hecho: viaja de uno a otro con el mouse, y con el teclado aparece en su lugar, sin viaje */
const elegir = (li, seco) => {
  if (es === li) return;
  const luz = z.querySelector(".ef-luz"), raya = z.querySelector(".ef-raya"), h = li?.querySelector(".ef-he");
  if (!h) { es = null; [luz, raya].forEach(n => n?.classList.remove("ve")); z.classList.remove("ef-sel"); return; }
  const a = li.parentNode.offsetLeft + li.offsetLeft + h.offsetLeft, b = z.querySelector(".ef-cinta").offsetWidth - a - h.offsetWidth;
  luz.classList.toggle("viaja", !!es && !seco);
  if (!es) luz.offsetWidth;   // que la luz empiece ya en su lugar
  luz.style.clipPath = `inset(0 ${b}px 0 ${a}px)`;
  const en = k => { raya.style.transform = `translateX(${a}px) scaleX(${k})`; };
  raya.classList.remove("viaja");
  if (!es && !seco) { en(.02); raya.offsetWidth; }
  raya.classList.toggle("viaja", !seco);
  en(h.offsetWidth / 100);
  [luz, raya].forEach(n => n.classList.add("ve"));
  z.querySelector(".ef-hace").textContent = L.hace(hoy.anio - h.dataset.a);
  es = li;
  z.classList.add("ef-sel");
};

/* cada texto, en el ancho justo para que entre en dos renglones parejos */
const medir = u => u.querySelectorAll(".ef-tx").forEach(t => {
  t.classList.remove("dos"); t.style.width = "";
  const n = t.getBoundingClientRect().width; if (n < 170) return;
  const alto = 2 * parseFloat(getComputedStyle(t).lineHeight) + 1;
  t.classList.add("dos");
  let k = Math.ceil(n / 2);
  do { t.style.width = k + "px"; k += 4; } while (t.offsetHeight > alto && k < n);
});
const armar = (desde = 0) => {
  elegir(null); clearTimeout(espera); cancelAnimationFrame(cuadro); anim?.cancel(); anim = null;
  const c = z.querySelector(".ef-cinta"), u = c.children[0];
  while (c.children[1]) c.lastChild.remove();
  medir(u);
  // la luz es la misma cinta pintada con el otro color y recortada sobre el hecho elegido
  const luz = () => {
    const l = document.createElement("div"), y = document.createElement("div");
    l.className = "ef-luz"; l.setAttribute("aria-hidden", "true"); y.className = "ef-raya";
    [...c.children].forEach(k => l.append(k.cloneNode(true)));
    l.querySelectorAll("a").forEach(a => a.removeAttribute("href"));
    c.append(l, y);
  };
  if (quieto.matches) return luz();
  // el ancho exacto, con decimales: redondeado, cada vuelta daba un saltito
  w = u.getBoundingClientRect().width; if (!w) return luz();
  for (let n = Math.ceil(c.parentNode.offsetWidth / w); n > 0; n--) {
    const k = u.cloneNode(true);
    k.setAttribute("aria-hidden", "true"); k.querySelectorAll("a").forEach(a => { a.tabIndex = -1; });
    c.append(k);
  }
  luz();
  anim = c.animate([{transform: "translate3d(0,0,0)"}, {transform: `translate3d(${-w}px,0,0)`}], {duration: dur(), iterations: Infinity});
  anim.playbackRate = 0; ponerEn(desde * w);
  espera = setTimeout(() => andar(500), desde ? 0 : 1600);   // el primer hecho espera quieto, para que se pueda leer entero
};

const pintar = lista => {
  const dia = L.dia(+hoy.dia, L.mes[hoy.mes - 1]);
  const hechos = lista.map(([a, t, g]) => {
    const d = `<span class="ef-an">${a}</span><span class="ef-tx">${txt(t)}</span>`;
    return `<li>${g ? `<a class="ef-he" data-a="${a}" draggable="false" href="${enlaceIdioma(`gobiernos?gobierno=${g}`)}">${d}</a>` : `<span class="ef-he" data-a="${a}">${d}</span>`}</li>`;
  }).join("");
  encima = foco = false; lleva = es = null;
  z.classList.remove("ef-sel");
  z.innerHTML = `<div class="ef-zoc${primera ? " entra" : ""}"><p class="ef-fe"><span class="ef-dia">${dia}</span><span class="ef-hace" aria-hidden="true">${L.hace(100)}</span></p>
    <div class="ef-pista" tabindex="0" role="group" aria-label="${txt(L.pista(dia))}"><div class="ef-cinta"><ul>${hechos}<li class="ef-vuelta" aria-hidden="true">${SOL}</li></ul></div></div>
    <button type="button" class="ef-ic" data-p="${+paro}" aria-label="${paro ? L.reanudar : L.pausar}"><svg class="pa" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h3.4v12H3zM9.6 2H13v12H9.6z"/></svg><svg class="pl" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z"/></svg></button></div>`;
  primera = false;
  const p = z.querySelector(".ef-pista"), b = z.querySelector(".ef-ic"), f = z.querySelector(".ef-fe");
  f.style.minWidth = Math.ceil(f.getBoundingClientRect().width) + 1 + "px";   // entero: con decimales, elegir un hecho movía el ancho de la cinta y la volvía a armar
  armar();
  b.onclick = () => { paro = !paro; b.dataset.p = +paro; b.setAttribute("aria-label", paro ? L.reanudar : L.pausar); clearTimeout(espera); andar(); };
  const deLista = e => e.target.closest(".ef-cinta li:not(.ef-vuelta)");
  p.onpointerenter = e => { if (e.pointerType === "mouse") { encima = true; clearTimeout(espera); andar(); } };
  p.onpointerover = e => { if (e.pointerType === "mouse" && !lleva) elegir(deLista(e)); };
  p.onpointerleave = e => { if (e.pointerType === "mouse") { encima = false; if (!foco && !lleva) elegir(null); if (!lleva) andar(); } };
  // arrastrar: la cinta sigue al dedo, y al soltarla su impulso se funde con la velocidad de siempre
  let corrio = false;
  p.onpointerdown = e => {
    if (!anim || lleva || e.button) return;
    corrio = false;
    lleva = {id: e.pointerId, x0: e.clientX, x: e.clientX, t: e.timeStamp, v: 0};
    frenar();
  };
  p.onpointermove = e => {
    if (!lleva || e.pointerId !== lleva.id) return;
    if (!corrio) {
      if (Math.abs(e.clientX - lleva.x0) < 5) return;
      corrio = true; foco = false; elegir(null);
      p.setPointerCapture(e.pointerId); p.classList.add("lleva");
      lleva.x = e.clientX; lleva.t = e.timeStamp;
      return;
    }
    const dx = e.clientX - lleva.x, dt = Math.max(1, e.timeStamp - lleva.t);
    anim.currentTime -= dx / BASE * 1000;
    lleva.v = .6 * lleva.v + .4 * dx / dt; lleva.x = e.clientX; lleva.t = e.timeStamp;
  };
  p.onpointerup = p.onpointercancel = e => {
    if (!lleva || e.pointerId !== lleva.id) return;
    const v = e.timeStamp - lleva.t > 80 ? 0 : lleva.v;
    lleva = null; p.classList.remove("lleva");
    if (!anim) return;
    anim.playbackRate = Math.max(-60, Math.min(60, -v * 1000 / BASE));
    andar(corrio ? 325 : 0);
  };
  p.addEventListener("click", e => {
    if (corrio) { e.preventDefault(); corrio = false; return; }
    if (e.pointerType !== "mouse" && e.detail && !e.target.closest("a")) { const l = deLista(e); elegir(l === es ? null : l); foco = !!es; andar(); }
  }, true);
  p.addEventListener("wheel", e => {
    if (!anim || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault(); elegir(null); anim.currentTime += e.deltaX / BASE * 1000;
  }, {passive: false});
  // teclado: sin animación, el hecho aparece en su lugar
  const lis = [...z.querySelectorAll(".ef-cinta > ul:first-child > li:not(.ef-vuelta)")];
  const ir = l => { frenar(); foco = true; ponerEn(l.offsetLeft); elegir(l, true); };
  const primero = () => lis[Math.max(0, lis.findIndex(l => l.offsetLeft >= x() - 2))];
  p.onkeydown = e => {
    const s = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if (!s || !anim) return;
    e.preventDefault();
    const k = lis.indexOf(es);
    ir(k < 0 ? primero() : lis[(k + s + lis.length) % lis.length]);
  };
  p.addEventListener("focusin", e => { if (anim && e.target.matches(":focus-visible")) ir(e.target.closest("li") || primero()); });
  p.addEventListener("focusout", e => { if (!p.contains(e.relatedTarget) && foco) { foco = false; elegir(null); andar(); } });
  vista.disconnect(); vista.observe(z); ancho.disconnect(); antes = 0; ancho.observe(p);
};
// fuera de la pantalla no trabaja
const vista = new IntersectionObserver(([e]) => { if (anim) e.isIntersecting ? anim.play() : anim.pause(); });
let antes = 0;
const ancho = new ResizeObserver(([e]) => { const n = Math.round(e.contentRect.width); if (antes && Math.abs(n - antes) < 2) return; if (antes) armar(anim ? x() / w : 0); antes = n; });
document.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse" && foco && !e.target.closest(".ef-pista")) { foco = false; elegir(null); andar(); } });

// si los datos no llegan o el día no tiene ninguna, el zócalo no se ve y la portada queda como siempre
const cargar = async () => {
  const h = hoyArg();
  if (hoy && h.dia === hoy.dia && h.mes === hoy.mes) return;
  try {
    const r = await fetch(`${RAIZ}datos/efemerides/${IDIOMA === "en" ? "en-" : ""}${h.mes}.json`);
    if (!r.ok) throw new Error(r.status);
    const lista = (await r.json())[h.dia] || [];
    await document.fonts.ready;
    hoy = h; z.hidden = !lista.length;
    if (lista.length) pintar(lista);
  } catch { if (!hoy) z.hidden = true; }
};
cargar();
quieto.addEventListener("change", () => { if (z.firstElementChild) armar(); });
// una pestaña que quedó abierta de un día para el otro
document.addEventListener("visibilitychange", () => { if (!document.hidden) cargar(); });
};
