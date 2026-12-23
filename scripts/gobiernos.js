/* Historia de los gobiernos (23 de diciembre de 2026, docs/roadmap/GOBIERNOS.md). Pedido del autor: los gobiernos desde el Virreinato hasta hoy,
   con biografías, sistema de gobierno, ministros y cortes, "interactivo, como hicimos con deportes, rutas comerciales". Diseño: el tablero 3 de las
   maquetas, elegido por el autor. Cada componente contesta una sola pregunta: la fila de épocas, la tira de cifras, la lista de quién gobernó y
   cuánto duró, la ficha de cada gobierno, las tres tarjetas del Estado y, al final, un gráfico por vez de cómo cambió.
   Lo copia 03_construir_sitio.py a sitio/gobiernos.js y lo pide solo gobiernos.html. Lee datos/gobiernos.json (scripts/gobiernos_sitio.py), que ya
   trae calculado todo lo que se dice de cada gobierno: acá solo se dibuja. Sin D3 ni otra biblioteca. */
(() => {
  "use strict";
  const raiz = document.getElementById("gb");
  if (!raiz) return;
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"})[c]);
  const angosta = () => innerWidth < 768;
  const suave = () => matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth";
  const dia = s => Date.parse(s + "T00:00Z") / 864e5;

  let D;
  const E = {ep: -1, id: "", tab: "vida", ver: "", cam: "cong", tabla: false};

  fetch("datos/gobiernos.json").then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => {
    D = d;
    raiz.setAttribute("aria-busy", "false");
    $("gb-estado").textContent = "Datos cargados.";
    arrancar();
  }).catch(() => {
    raiz.setAttribute("aria-busy", "false");
    raiz.classList.add("gb-sin");
    $("gb-falla").hidden = false;
    $("gb-estado").textContent = "";
  });

  // ---- piezas chicas
  const GRUPO = '<svg viewBox="0 0 48 32" aria-hidden="true" fill="currentColor"><circle cx="24" cy="10" r="6"/><circle cx="10" cy="13" r="4.5"/><circle cx="38" cy="13" r="4.5"/><path d="M13 32c0-8 4-13 11-13s11 5 11 13zM2 30c0-7 3-10 8-10q2 0 3 .8-3 4-3 9.2zM46 30c0-7-3-10-8-10q-2 0-3 .8 3 4 3 9.2z"/></svg>';
  const SILLON = '<svg viewBox="-6 -2 38 34" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3 2"><path d="M6 2h14v15H6zM3 17h20v5H3zM5.5 22v7M20.5 22v7"/></svg>';
  const ICO = {
    cong: '<path d="M3 21h18M4 10h16L12 4zM6 10v8M10 10v8M14 10v8M18 10v8"/>',
    min: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 12h18"/>',
    cor: '<path d="M12 4v16M8 20h8M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>',
  };
  const ico = k => `<svg class="gb-ico" viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;
  // la cara chica de la lista (redonda) y el retrato de la ficha. Sin retrato, el dibujo de un grupo o, si no había gobierno, el sillón vacío
  const cara = (g, clase, chica) => g.f
    ? `<span class="gb-cara ${clase}"><img src="img/gobiernos/${chica ? g.f.replace(".webp", "-c.webp") : g.f}" alt="${chica ? "" : esc(g.cred[0] || "Retrato de " + g.n)}" width="${chica ? 96 : 288}" height="${chica ? 96 : 360}" loading="lazy" decoding="async"></span>`
    : `<span class="gb-cara gb-sin-foto ${clase}">${g.vac ? SILLON : GRUPO}</span>`;
  const fuentes = (t, l) => l.length ? `<details class="gb-fuentes"><summary>${t}</summary><ul>${l.map(u => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(decodeURI(u).replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""))}</a></li>`).join("")}</ul></details>` : "";
  const punto = k => `<i class="gb-pto" data-k="${k}"></i>`;
  const conmutador = (rotulo, l, activo, dato) => `<div class="conmutador" role="group" aria-label="${rotulo}" data-propio style="--n:${l.length};--i:${l.findIndex(x => x[0] === activo)}">` +
    l.map(([k, t]) => `<button type="button" data-${dato}="${k}" aria-pressed="${k === activo}">${t}</button>`).join("") + "</div>";
  const G = () => D.g[E.id];
  const epocaDe = id => D.epocas.findIndex(p => p.grupos.some(g => g[1].includes(id)));

  // ---- 1. las cifras de la época
  function cifras(p) {
    const l = D.g[p.largo], kpi = (t, c, s, txt = " rt-k-txt") => `<div class="rt-kpi"><p class="rt-k-tit">${t}</p><p class="rt-k-cifra${txt}">${c}</p><p class="rt-k-sub">${s}</p></div>`;
    return `<h2 class="gb-tit" id="gb-tit">${esc(p.n)} <small>${p.d} a ${p.h}</small></h2><div class="rt-kpis gb-kpis">` +
      kpi("Gobiernos", p.gob, `en ${p.anios} años`, "") +
      `<div class="rt-kpi"><p class="rt-k-tit">Cómo llegaron</p><ul class="gb-llegada">${p.lleg.map(([k, t, n]) => `<li>${punto(k)}<b>${n}</b> ${esc(t)}</li>`).join("")}</ul></div>` +
      kpi("El más largo", cara(l, "gb-32", true) + esc(l.c), l.du) + kpi("Duración promedio", p.prom, p.psub) + "</div>";
  }

  // ---- 2. la lista: una fila por gobierno, con la barra desde cero
  function renglon(id, nombre, der, abajo, ancho, k, elegido) {
    const g = D.g[id];
    return `<li><button type="button"${g.vac ? ' class="sin"' : ""} data-gob="${id}" aria-pressed="${elegido}">${cara(g, "gb-40", true)}<span class="rt-b-n">${esc(nombre)}</span><span class="rt-b-x">${der}</span>` +
      `<span class="rt-b-barra" data-k="${k}"><i style="width:${ancho}%"></i></span><span class="rt-b-d">${esc(abajo)}</span></button></li>`;
  }
  function lista(p) {
    const ids = p.grupos.flatMap(g => g[1]), mx = Math.max(...ids.filter(i => !D.g[i].vac).map(i => D.g[i].d));
    return `<section class="rt-card" id="gb-lista" aria-labelledby="gb-l-t"><h3 class="rt-card-tit" id="gb-l-t">¿Quién gobernó y cuánto duró?</h3><p class="rt-card-sub">En orden de llegada. El color dice cómo llegó</p>` +
      p.grupos.map(([t, l]) => (t ? `<p class="gb-grupo">${t}</p>` : "") + `<ul class="gb-lista">${l.map(i => { const g = D.g[i]; return renglon(i, g.c, g.du, g.an, Math.min(100, g.d / mx * 100), g.k, i === E.id); }).join("")}</ul>`).join("") +
      `<div class="gb-acc"><button type="button" class="boton chico" data-tabla aria-expanded="${E.tabla}">${E.tabla ? "Ocultar la tabla" : "Ver tabla"}</button></div></section>`;
  }

  // ---- 3. la ficha del gobierno elegido
  function ficha() {
    const g = G(), o = D.orden.indexOf(E.id), ang = angosta();
    const datos = `<dl class="gb-datos">${[["Gobernó", g.du], ["Desde", g.ini], ["Hasta", g.fin], g.e ? ["Edad al asumir", g.e + " años"] : null].filter(Boolean).map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
    const cred = () => {
      if (!g.f) return "";
      const [quien, autor, lic, url, pag] = g.cred;
      return `<p class="gb-cred">${esc(quien)} Retrato: <a href="${esc(pag)}" target="_blank" rel="noopener">${esc(autor)}</a>, ${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(lic)}</a>` : esc(lic)}. Recortado por Datina.</p>`;
    };
    const texto = {
      vida: () => `<p>${esc(g.bio)}</p>${cred()}`,
      lle: () => g.lle.map(([t, x]) => `<h4>${t}</h4><p>${esc(x)}</p>`).join(""),
      hec: () => `<ul class="gb-hechos">${g.hec.map(([c, x]) => `<li><span class="gb-cuando">${c}</span><span>${esc(x)}</span></li>`).join("")}</ul>`,
    }[E.tab]();
    return `<section class="rt-card gb-ficha" id="gb-ficha" aria-labelledby="gb-f-t"><div class="gb-cab">${cara(g, "gb-retrato")}<div><h3 id="gb-f-t">${esc(g.n)}</h3><p class="gb-cargo">${esc(g.cargo)}</p>` +
      `<p class="gb-llego">${punto(g.k)}${esc(g.ka)}</p>${ang ? "" : datos}</div>${ang ? datos : ""}</div></section>${estado(g)}` +
      `<section class="rt-card gb-ficha gb-lee" aria-label="Biografía, cómo gobernó y hechos">${conmutador("Qué se lee", [["vida", "Biografía"], ["lle", "Cómo gobernó"], ["hec", "Hechos"]], E.tab, "tab")}<div class="gb-txt">${texto}</div>` +
      fuentes("Fuentes de este gobierno", g.fu) +
      `<div class="gb-nav"><button type="button" class="boton chico" data-paso="-1"${o ? "" : " disabled"}>Anterior</button><button type="button" class="boton chico gb-volver" data-volver>Ver la lista</button><button type="button" class="boton chico" data-paso="1"${o < D.orden.length - 1 ? "" : " disabled"}>Siguiente</button></div></section>`;
  }

  // ---- 4. el Estado de ese gobierno: tres tarjetas y el detalle de la que se abre
  function estado(g) {
    const det = () => {
      const x = g.est[E.ver];
      return `<section class="rt-card gb-det" id="gb-det"><h4>${x.h}</h4>${x.p.map(t => `<p>${esc(t)}</p>`).join("")}` +
        (x.l && x.l.length ? `<ul class="gb-dos">${x.l.map(([c, q]) => `<li>${esc(c)}${q ? `<small>${esc(q)}</small>` : ""}</li>`).join("")}</ul>` : "") +
        (x.j ? `<ul class="gb-dos gb-jueces">${x.j.map(([n, q, s]) => `<li${s ? ' class="suyo"' : ""}><b>${esc(n)}</b><small>${esc(q)}</small></li>`).join("")}</ul>` : "") +
        (x.p2 ? `<p>${esc(x.p2)}</p>` : "") + (x.norma ? `<p class="gb-norma">Norma: ${esc(x.norma)}</p>` : "") + "</section>";
    };
    const tarjeta = k => {
      const x = g.est[k], ab = E.ver === k;
      return `<section class="rt-card${ab ? " abierta" : ""}"><h4 class="gb-e-tit">${ico(k)}${x.t}</h4><p class="gb-e-cifra">${x.c}</p><p class="rt-k-sub">${x.s}</p>` +
        `<button type="button" class="enlace gb-ver" data-ver="${k}" aria-expanded="${ab}">${ab ? "Cerrar" : x.v}<span class="solo-lector">, ${x.t}</span></button></section>${ab && angosta() ? det() : ""}`;
    };
    return `<h3 class="gb-sub">El Estado ${g.vac ? "en ese momento" : "durante su gobierno"}</h3><div class="gb-estado">${["cong", "min", "cor"].map(tarjeta).join("")}</div>${E.ver && !angosta() ? det() : ""}`;
  }

  // ---- 5. cómo cambió el Estado: un gráfico por vez, con el gobierno elegido en amarillo
  const CAM = {cong: ["Congreso", "¿Cuántas veces estuvo cerrado el Congreso?"], min: ["Ministerios", "¿Cuántos ministerios hubo en cada momento?"], cor: ["Corte Suprema", "¿Cuántos cargos de juez tuvo la Corte Suprema?"]};
  const NUM = ["cero", "una", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"];
  function escalera(T, tope, marcas, rotulos, nombre, ancho) {
    const S = T.map(([a, b, n]) => [dia(a), dia(b), n]), W = Math.max(260, ancho), H = angosta() ? 220 : 280, l = 26, t = 34, bo = 28, a = S[0][0], b = S.at(-1)[1], g = G();
    const x = d => l + (d - a) / (b - a) * (W - l), y = n => H - bo - n / tope * (H - bo - t), u = Math.max(a, dia(g.ia)), v = Math.min(b, dia(g.ib));
    let s = marcas.map(n => `<line class="guia" x1="${l}" x2="${W}" y1="${y(n)}" y2="${y(n)}"/><text x="${l - 8}" y="${y(n) + 4}" text-anchor="end">${n}</text>`).join("");
    const d = `M${x(a)} ${y(S[0][2])}` + S.map((q, i) => `${i ? "V" + y(q[2]) : ""}H${x(q[1])}`).join("");
    s += `<path class="area" d="${d}V${y(0)}H${x(a)}Z"/>`;
    if (v > u) s += `<rect class="sel" x="${x(u)}" y="${t - 12}" width="${Math.max(4, x(v) - x(u))}" height="${y(0) - t + 12}"/><text class="s" x="${Math.min(W - 40, Math.max(l + 40, (x(u) + x(v)) / 2))}" y="${t - 20}" text-anchor="middle">${esc(g.c)}</text>`;
    s += `<path class="linea" d="${d}"/>`;
    S.forEach((q, i) => { const r = rotulos(q, i, x(q[1]) - x(q[0])); if (r) s += `<text class="v" x="${(x(q[0]) + x(q[1])) / 2}" y="${y(q[2]) - 9}" text-anchor="middle">${r}</text>`; });
    for (let A = 1860; dia(A + "-01-01") <= b; A += angosta() ? 40 : 20) if (dia(A + "-01-01") >= a) s += `<text x="${x(dia(A + "-01-01"))}" y="${H - 6}" text-anchor="middle">${A}</text>`;
    return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(nombre)}">${s}</svg>`;
  }
  function cambio() {
    const caja = $("gb-cambio");
    caja.innerHTML = `<h2>¿Cómo cambió el Estado?</h2>${conmutador("Qué parte del Estado", Object.entries(CAM).map(([k, v]) => [k, v[0]]), E.cam, "cam")}` +
      `<section class="rt-card" id="gb-cam-caja"><h3>${CAM[E.cam][1]}</h3><p class="rt-card-sub" id="gb-cam-sub"></p><div class="gb-graf" id="gb-cam-graf"></div><p class="gb-ley" id="gb-cam-ley"></p></section>`;
    const sub = $("gb-cam-sub"), graf = $("gb-cam-graf"), ley = $("gb-cam-ley"), ancho = graf.clientWidth;
    if (E.cam === "cong") {
      const C = D.congreso, tot = C.reduce((s, c) => s + c[2], 0), mx = Math.max(...C.map(c => c[2])), m = Math.ceil(C.length / 2);
      const col = l => `<ul class="gb-lista">${l.map(c => renglon(c[4], `${c[0].slice(0, 4)} a ${c[1].slice(0, 4)}`, c[3], D.g[c[4]].c, c[2] / mx * 100, D.g[c[4]].k, c[4] === E.id)).join("")}</ul>`;
      const r = NUM[C.length];
      sub.textContent = `${r[0].toUpperCase() + r.slice(1)} veces entre ${C[0][0].slice(0, 4)} y ${C.at(-1)[1].slice(0, 4)}. En total, unos ${Math.round(tot / 365.25)} años`;
      graf.innerHTML = `<div class="gb-cierres">${col(C.slice(0, m))}${col(C.slice(m))}</div>`;
      ley.textContent = "Cinco cierres siguieron a golpes de Estado. El de 1962, en gris, fue un receso por decreto de Guido. El nombre es el del gobierno que empezó en ese momento. Cada cierre se cuenta hasta el día en que la nueva Cámara de Diputados eligió presidente.";
      return;
    }
    if (E.cam === "min") {
      const M = D.ministerios, mM = Math.max(...M.map(s => s[2])), largos = new Set(M.map((z, i) => dia(z[1]) - dia(z[0]) > 9000 ? i : -1));
      largos.add(M.findIndex(z => z[2] === mM));
      sub.textContent = `Ministerios que fijaba la norma, ${M[0][0].slice(0, 4)} a hoy. Hoy son ${M.at(-1)[2]} y el máximo fue ${mM}`;
      graf.innerHTML = escalera(M, mM + 1, [0, 5, 10, 15, 20], (z, i) => largos.has(i) ? z[2] : "", `${CAM.min[1]} ${sub.textContent}`, ancho);
      ley.textContent = "En amarillo, el gobierno elegido en la lista. La cantidad es la de la norma vigente y no siempre coincide con los ministros que asumieron.";
      return;
    }
    const mx = Math.max(...D.corte.map(s => s[2])), alto = D.corte.find(s => s[2] === mx);
    sub.textContent = `Cargos que fijaba la ley, ${D.corte[0][0].slice(0, 4)} a hoy. Fueron cinco casi siempre y ${NUM[mx]} entre ${alto[0].slice(0, 4)} y ${alto[1].slice(0, 4)}`;
    graf.innerHTML = escalera(D.corte, 10, [0, 5, 10], (z, i, w) => w > 110 ? z[2] + " cargos" : w > 24 ? z[2] : "", `${CAM.cor[1]} ${sub.textContent}`, ancho);
    ley.textContent = "En amarillo, el gobierno elegido en la lista. Son los cargos previstos, no los ocupados.";
  }

  // ---- la tabla de la época
  const tabla = p => `<section class="rt-card gb-tabla-c" id="gb-tabla" tabindex="-1" aria-labelledby="gb-tabla-t"><div class="gb-tabla-cab"><h3 class="rt-card-tit" id="gb-tabla-t">Gobiernos de ${p.d} a ${p.h}</h3><button type="button" class="boton chico" data-tabla>Ocultar la tabla</button></div>` +
    `<div class="gb-tabla" tabindex="0" role="region" aria-label="Tabla de los gobiernos"><table><thead><tr>${["Gobierno", "Desde", "Hasta", "Cómo llegó", "Ministerios", "Congreso"].map(t => `<th scope="col">${t}</th>`).join("")}</tr></thead><tbody>` +
    p.grupos.flatMap(g => g[1]).map(i => { const g = D.g[i]; return `<tr><th scope="row">${esc(g.n)}</th><td>${g.ini}</td><td>${g.fin}</td><td>${esc(g.ka)}</td><td>${g.est.min.c}</td><td>${g.est.cong.c}</td></tr>`; }).join("") + "</tbody></table></div></section>";

  // ---- armar y mover
  function pintar() {
    const p = D.epocas[E.ep], n = p.grupos.flatMap(g => g[1]).length, larga = n > 15;
    const que = `<section class="rt-card gb-epo-txt"><h3 class="rt-card-tit">¿Qué pasó en esos años?</h3><p>${esc(p.r)}</p>` +
      `<details class="gb-fuentes gb-corte"><summary>Por qué estos años son un período</summary><p>${esc(p.cri)}</p><p><b>Lo cortan igual o parecido:</b> ${esc(p.si)}.</p><p><b>Lo cortan distinto:</b> ${esc(p.no)}.</p>${fuentes("Fuentes", p.fu)}</details></section>`;
    $("gb-epocas").querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-pressed", String(i === E.ep)));
    $("gb-epoca").value = E.ep;
    $("gb-vista").innerHTML = `${cifras(p)}<div class="gb-tablero"><div class="gb-izq${n < 7 ? " fija" : ""}">${lista(p)}${larga ? "" : que}</div><div class="gb-der"><div class="gb-der" id="gb-der"></div>${larga ? que : ""}</div></div>${E.tabla ? tabla(p) : ""}`;
    detalle();
  }
  function detalle() {
    $("gb-der").innerHTML = ficha();
    cambio();
    const u = new URL(location.href);
    u.searchParams.set("gobierno", E.id);
    history.replaceState(history.state, "", u);
  }
  const lado = () => { $("gb-der").innerHTML = ficha(); };
  function ir(id) {
    const ep = epocaDe(id);
    E.id = id;
    if (ep !== E.ep) { E.ep = ep; pintar(); return; }
    $("gb-lista").querySelectorAll("[data-gob]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.gob === id)));
    detalle();
  }
  const epoca = i => ir(D.epocas[(i + D.epocas.length) % D.epocas.length].abre);
  const foco = q => raiz.querySelector(q)?.focus({preventScroll: true});

  function arrancar() {
    $("gb-epocas").innerHTML = D.epocas.map((p, i) => `<button type="button" data-epoca="${i}"><b>${p.d}</b>${esc(p.c)}</button>`).join("");
    $("gb-epoca").innerHTML = D.epocas.map((p, i) => `<option value="${i}">${p.d}. ${esc(p.c)}</option>`).join("");
    $("gb-epoca").onchange = e => epoca(+e.target.value);
    raiz.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b || b.disabled) return;
      const d = b.dataset, y = scrollY;
      if (d.epoca) { epoca(+d.epoca); foco(`[data-epoca="${d.epoca}"]`); }
      else if (d.salto) { epoca(E.ep + +d.salto); }
      else if (d.tab) { E.tab = d.tab; lado(); foco(`[data-tab="${d.tab}"]`); }
      else if (d.ver) { E.ver = E.ver === d.ver ? "" : d.ver; lado(); foco(`[data-ver="${d.ver}"]`); }
      else if (d.cam) { E.cam = d.cam; cambio(); foco(`[data-cam="${d.cam}"]`); }
      else if ("tabla" in d) {
        E.tabla = !E.tabla;
        pintar();
        const z = E.tabla ? $("gb-tabla") : $("gb-lista").querySelector("[data-tabla]");
        z.focus({preventScroll: true});
        z.scrollIntoView({block: E.tabla ? "start" : "center"});
        return;
      }
      else if ("volver" in d) { $("gb-lista").scrollIntoView({behavior: suave()}); foco(`#gb-lista [data-gob="${E.id}"]`); return; }
      else if (d.paso) {
        const id = D.orden[D.orden.indexOf(E.id) + +d.paso];
        if (id) ir(id);
        foco(`[data-paso="${d.paso}"]:not([disabled])`);
      }
      else if (d.gob) {
        const abajo = b.closest("#gb-cambio");
        ir(d.gob);
        foco(`${abajo ? "#gb-cambio" : "#gb-lista"} [data-gob="${d.gob}"]`);
        if (abajo || innerWidth <= 1080) { $("gb-ficha").scrollIntoView({behavior: suave()}); return; }
      }
      scrollTo({top: y, behavior: "instant"});
    });
    let w = innerWidth;
    addEventListener("resize", () => { if (innerWidth !== w) { w = innerWidth; pintar(); } });
    const pide = new URLSearchParams(location.search).get("gobierno"), hoy = D.epocas.length - 1;
    ir(D.g[pide] ? pide : D.epocas[hoy].abre);
  }
})();
