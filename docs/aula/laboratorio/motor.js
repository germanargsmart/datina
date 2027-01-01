// El laboratorio de problemas: la entrada, los siete pasos, las cuatro pruebas y la ficha. Los problemas están en temas.js y problemas.json, y los datos
// (D) los pone scripts/aula_laboratorio.py. Nada de lo que se escribe sale de la página: queda en la pestaña (sessionStorage) y se pierde al cerrarla.
const $ = (i) => document.getElementById(i),
  esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const mi = (t) => t[0].toLowerCase() + t.slice(1);
const km = (a, b) => {
  const r = Math.PI / 180,
    h = Math.sin(((b[0] - a[0]) * r) / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(((b[1] - a[1]) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};
// lo que elige y escribe quien lo usa. Un campo nuevo va acá, para que siga andando lo que quedó guardado con la versión anterior
const nuevo = (pr = deCat("aca", "38")[0] || "internet", pv = "38") => ({
  v: -1,
  doc: 0,
  pr,
  pv,
  cmp: "",
  no: [],
  ini: "",
  tit: "",
  dat: "",
  voz: [
    { q: "", t: "" },
    { q: "", t: "" },
  ],
  sor: "",
  pen: 0,
  cau: [],
  otra: "",
  prom: "",
  foco: -1,
  como: "",
  para: "",
  ideas: ["", "", ""],
  id: -1,
  ban: "",
  corte: 0,
  gol: "",
  map: [
    { n: "", r: -1, ok: 0 },
    { n: "", r: -1, ok: 0 },
  ],
  num: [
    { g: "", r: -1, ok: 0 },
    { g: "", r: -1, ok: 0 },
  ],
  per: { que: "", n: 5, m: 4, r1: "", cam: "", r2: "" },
  hac: "",
  ped: "",
  qui: "",
  fec: "",
  est: "",
  fal: "",
  ej: 0,
  cat: "aca",
  dp: "",
  med: { que: "", a: ["", "", "", "", ""], esp: "", cam: "", meta: "", b: ["", "", "", "", ""], modo: "", pa: ["", ""], pb: ["", ""], otra: "" },
});
let S = window.claude?.hot?.data || null;
if (!S)
  try {
    S = JSON.parse(sessionStorage.getItem("lab2"));
  } catch {}
S = Object.assign(nuevo(), S || {});
S.med = Object.assign(nuevo().med, S.med);
if (!TEMAS[S.pr]) S = nuevo();
window.claude?.hot?.snapshot?.(() => S);
const guarda = () => {
  try {
    sessionStorage.setItem("lab2", JSON.stringify(S));
  } catch {}
};
// el problema elegido, su dato y cómo se dice
const T = () => TEMAS[S.pr],
  val = (p = S.pv, k = S.pr) => D.V[k]?.[p],
  prov = (p) => (p === "00" ? "el país" : D.P[p]),
  lugar = () => D.P[S.pv];
const fmt = (x, k = S.pr) => {
  const f = TEMAS[k].f;
  return x === undefined ? "sin dato" : (x < -0.05 ? "−" : "") + (f === "n" ? nf(x) : r1(x)) + (f === "km" ? " km" : f === "%" ? "%" : "");
};
const frase = (p = S.pv) => {
  const v = val(p);
  return v === undefined ? "" : T().frase(T().f === "n" ? nf(v) : r1(v), v, p);
};
const hayDep = () => T().dep && D.DP[S.pv].some((d) => D.DV[S.pr][d[0]] !== undefined),
  dep = () => (hayDep() && S.dp ? D.DP[S.pv].find((d) => d[0] === S.dp) : null);
const cur = () => (dep() ? D.DV[S.pr][S.dp] : val()),
  sitio = () => (dep() ? `${dep()[1]}, ${lugar()}` : T().lugar || lugar());
const fraseDe = (v) => T().frase(T().f === "n" ? nf(v) : r1(v), v, S.pv);
const nums = (a) => a.map((x) => parseFloat(String(x).replace(",", "."))).filter((x) => x >= 0),
  prom = (a) => {
    const n = nums(a);
    return n.length ? n.reduce((x, y) => x + y, 0) / n.length : null;
  };
const num = (x) => {
  const v = parseFloat(String(x ?? "").replace(",", "."));
  return v >= 0 ? v : null;
};
// se mide de dos formas: contando cinco días, o preguntando a varias personas o mirando varias cosas
const esP = () => (S.med.modo ? S.med.modo === "p" : !!T().med?.parte),
  mal2 = (k) => {
    const [n, s] = S.med["p" + k].map(num);
    return n !== null && s !== null && s > n;
  };
const medido = (k) => {
  if (!T().med) return null;
  if (!esP()) return prom(S.med[k]);
  const [n, s] = S.med["p" + k].map(num);
  return n > 0 && s !== null && s <= n ? (10 * s) / n : null;
};
// la unidad del problema vale solo si se mide lo que propone y de la forma que propone: si cambió una de las dos, se dice el número solo
const unidad = () => (S.pr === "propio" || esP() !== !!T().med.parte || (S.med.que.trim() && S.med.que.trim() !== T().med.que) ? "" : T().med.u);
const dice = (k) => {
  const u = unidad();
  if (!esP()) return `${r1(prom(S.med[k]))} ${u ? u + " " : ""}en promedio`;
  const [n, s] = S.med["p" + k].map(num);
  return `${r1(s)} de ${r1(n)}${u ? " " + u : ""}${n === 10 ? "" : `, o ${r1((10 * s) / n)} de cada 10`}`;
};
// piezas que se repiten: el título, los desplegables, los cuadros de texto y los botones
const titulo = () => (S.pr === "propio" ? S.tit.trim() || "Nuestro problema" : T().n);
const PV = Object.keys(D.P).sort((a, b) => D.P[a].localeCompare(D.P[b], "es"));
const sel = (id, ops, v, vac) =>
  `<select id="${id}">${vac ? `<option value="">${vac}</option>` : ""}${ops.map(([a, b]) => `<option value="${esc(a)}"${a === v ? " selected" : ""}>${esc(b)}</option>`).join("")}</select>`;
const caja = (k, et, v, ph, l = 1) =>
  `<label for="${k}">${et}</label>${l ? `<textarea id="${k}" data-k="${k}" maxlength="500" placeholder="${esc(ph || "")}">${esc(v)}</textarea>` : `<input id="${k}" data-k="${k}" maxlength="120" value="${esc(v)}" placeholder="${esc(ph || "")}">`}`;
const bt = (a, x, t, on, c = "") =>
  `<button type="button" id="b-${a}-${x}" data-a="${a}" data-x="${x}"${on === undefined ? "" : ` aria-pressed="${!!on}"`} class="${c}">${t}</button>`;
const ruta = (k, v) => {
  const p = k.split("-");
  let o = S;
  while (p.length > 1) o = o[p.shift()];
  if (v !== undefined) o[p[0]] = v;
  return o[p[0]];
};
// ---------------------------------------------------------------- la entrada: el mapa, las puertas y los problemas
const PX = (p) => (p[1] + 74) * Math.cos(0.66) * 24,
  PY = (p) => (-21.3 - p[0]) * 24,
  pd = (g, X, Y) => g.map((r) => "M" + r.map((z) => X(z).toFixed(1) + " " + Y(z).toFixed(1)).join("L") + "Z").join("");
const pais = () => {
  const k = S.pr,
    v = D.V[k],
    x = v
      ? Object.keys(D.P)
          .map((p) => v[p])
          .filter((z) => z !== undefined)
          .sort((a, b) => a - b)
      : [],
    a = x[0],
    b = x[x.length - 2];
  return `<svg id="mp" viewBox="-4 -4 400 815" role="group" aria-label="Mapa de la Argentina para elegir provincia">${Object.keys(D.G)
    .sort((a, b) => (a === S.pv) - (b === S.pv))
    .map((p) => {
      const z = v?.[p],
        t = z === undefined ? 0 : Math.max(0, Math.min(1, (z - a) / (b - a))),
        m = T().mal ? t : 1 - t;
      return `<path data-p="${p}" class="${p === S.pv ? "yo" : ""}" d="${pd(D.G[p], PX, PY)}" fill="${z === undefined ? (!v && p === S.pv ? "var(--sun)" : "var(--land)") : `color-mix(in oklab,var(--sun) ${Math.round(m * 100)}%,var(--land))`}"><title>${D.P[p]}${v ? ", " + fmt(z) : ""}</title></path>`;
    })
    .join("")}</svg>${v ? `<p class="esc">${(T().esc || ["Menos problema"])[0]}<i></i>${(T().esc || ["", "Más problema"])[1]}</p>` : ""}`;
};
const TXC = {
  aca: () => `Dos problemas propios, y cambian con la provincia. Los buscamos en documentos, desde lejos: si en tu lugar importa otro, empezá por ese.`,
  siglo: () => "Cosas que hace treinta años no pasaban, o no así.",
  prov: () => "Los mismos temas para las 24, con el dato de cada una. Sirven para comparar.",
  barrio: () => "Ninguna base de datos los mide. El dato lo hacés vos.",
};
const fila = (k) => {
  const t = TEMAS[k],
    e = k === S.pr,
    sin = t.d && val(S.pv, k) === undefined,
    pp = k === "propio";
  return `<li class="${e ? "el" : ""}"><button type="button" id="b-tema-${k}" data-a="tema" data-x="${k}" aria-expanded="${e}"><b>${esc(t.n)}</b><span>${t.nat ? esc(t.lugar) : t.d || (t.b ? t.q : t.sg || t.hecho ? "Dato de todo el país, para medir acá" : "Lo definís vos, con el mismo recorrido")}</span>${t.d ? `<em>${fmt(val(S.pv, k), k)}</em>` : ""}</button>${e ? `<div><p>${pp ? "Para algo que no está en ninguna lista. Es la mejor opción si ya sabés qué te preocupa." : sin ? `No hay dato de ${esc(lugar())} para este problema. Elegí otra provincia u otro problema.` : t.d ? `En ${esc(lugar())}, ${frase()}. ${t.a}.` : t.hecho ? esc(t.hecho) : "Datina no tiene este dato. Lo vas a medir vos."}</p>${bt("ir", 0, "Trabajar este problema", undefined, "ir").replace("<button", sin ? "<button disabled" : "<button")}</div>` : ""}</li>`;
};
const inicio = () => {
  const L = deCat(S.cat, S.pv);
  return `<div id="entra"><section id="pais" aria-label="Mapa"><div>${pais()}</div></section><section id="lista"><h1>¿Qué problema querés trabajar?</h1><p class="g">Elegí un lugar y un problema. Vas a averiguar por qué pasa, probar una idea que puede fallar y dejar una ficha para que otro la siga.</p><label for="pv">Tu provincia <small>o tocala en el mapa</small></label>${sel(
    "pv",
    PV.map((p) => [p, D.P[p]]),
    S.pv,
  )}<div class="fila cat" role="group" aria-label="Tipos de problema">${CAT.map(([k, n]) => bt("cat", k, k === "aca" ? "De " + esc(lugar()) : n, S.cat === k)).join("")}</div><p class="s">${TXC[S.cat]()}</p><ul>${L.map(fila).join("")}</ul><h2>¿No está el tuyo?</h2><ul>${fila("propio")}</ul><div class="fila">${bt("ejemplo", 1, "Ver un ejemplo terminado")}</div><p class="s">Sin registrarse. Lo que escribís queda en esta pestaña y no se envía a ningún lado. Si lo usás en clase, adentro hay un botón con la guía docente de cada paso.</p></section></div>`;
};
// ---------------------------------------------------------------- los siete pasos

// la tira con las 24 jurisdicciones, la elegida y la que se compara
const tira = () => {
  const W = 720,
    ps = Object.keys(D.P).filter((p) => val(p) !== undefined),
    v = ps.map((p) => val(p)),
    a = Math.min(...v),
    b = Math.max(...v),
    X = (z) => 24 + ((z - a) / (b - a)) * (W - 48),
    c = S.cmp,
    n = val("00");
  const et = (x, y, t, co) => {
    const an = x < 150 ? "start" : x > W - 150 ? "end" : "middle";
    return `<text x="${Math.max(8, Math.min(W - 8, x))}" y="${y}" text-anchor="${an}"${co ? ` style="fill:${co}"` : ""}>${t}</text>`;
  };
  return `<svg id="tira" viewBox="0 0 ${W} 150" role="img" aria-label="Las jurisdicciones ordenadas de menor a mayor. ${esc(lugar())}: ${fmt(val())}. El país: ${fmt(n)}"><path d="M24 76H${W - 24}" stroke="var(--line)" stroke-width="2"/><path d="M${X(n)} 48V96" stroke="var(--ink)" stroke-width="2" stroke-dasharray="4 3"/>${et(X(n), 112, `El país, ${fmt(n)}`)}${ps
    .sort((x, y) => (x === S.pv) - (y === S.pv) || (x === c) - (y === c))
    .map(
      (p) =>
        `<circle data-c="${p}" cx="${X(val(p))}" cy="76" r="${p === S.pv ? 12 : p === c ? 10 : 7}" fill="${p === S.pv ? "var(--sun)" : p === c ? "var(--deep)" : "var(--near)"}" fill-opacity="${p === S.pv || p === c ? 1 : 0.55}" stroke="${p === S.pv ? "#17202a" : "var(--bg)"}"><title>${D.P[p]}, ${fmt(val(p))}</title></circle>`,
    )
    .join("")}${et(X(val()), 34, `${esc(lugar())}, ${fmt(val())}`)}${c ? et(X(val(c)), 140, `${esc(D.P[c])}, ${fmt(val(c))}`, "var(--deep)") : ""}</svg>`;
};
const sig = (t, ok = 1, nota = "") =>
  `<div class="fila pie">${`<button type="button" id="b-sig" class="ir" data-a="paso" data-x="${S.v + 1}"${ok ? "" : " disabled"}>${t}</button>`}${S.v ? `<button type="button" class="at" id="b-ant" data-a="paso" data-x="${S.v - 1}">Volver</button>` : ""}${nota ? `<span class="s">${nota}</span>` : ""}</div>`;
const listas = () => S.cau.filter((c) => c.m);
const AP = ["Dato", "Testimonio", "Sospecha"],
  DE = ["La escuela", "El municipio", "La provincia", "La Nación", "Una empresa o cooperativa", "No sabemos"],
  TI = ["Construir o poner algo", "Acercar un servicio", "Cambiar una regla"];
// las pantallas, en orden: Ver, Escuchar, Desarmar, Elegir, Probar, Mover y Dejar
const V = [
  () => {
    const t = T(),
      pp = S.pr === "propio";
    return `<h1>${pp ? "¿Qué problema querés trabajar?" : esc(t.q)}</h1>${
      pp
        ? caja("tit", "Ponele un nombre corto", S.tit, "Por ejemplo, el patio se inunda", 0) +
          caja(
            "dat",
            "¿Qué dato o qué hecho muestra que pasa?",
            S.dat,
            "Cuántas veces, a cuántas personas, desde cuándo. Si no hay un dato, escribí cómo lo contarías",
          )
        : !t.d
          ? `${t.hecho ? `<p class="hecho">${esc(t.hecho)}</p><p class="s">Fuente: <a href="${esc(t.url)}" target="_blank" rel="noopener" style="color:inherit">${esc(t.fu)}</a></p>` : `<p class="g">Datina no tiene este dato, y casi seguro no lo tiene nadie. Por eso se empieza midiendo.</p>`}${t.tam ? `<div class="veo"><p><b>No pasa solo acá.</b> ${esc(t.tam)}</p><p class="s">Esta comparación es nuestra y no tiene una fuente detrás.</p></div>` : ""}`
          : `<p class="g">En ${esc(lugar())}, <b>${frase()}</b>.</p>${tira()}<div class="dos"><div><label for="cmp">Compará con otra provincia</label>${sel(
              "cmp",
              PV.filter((p) => p !== S.pv && val(p) !== undefined).map((p) => [p, D.P[p]]),
              S.cmp,
              "Elegir",
            )}</div><details><summary>Ver las ${Object.keys(D.P).filter((p) => val(p) !== undefined).length} en tabla</summary><table><tbody>${Object.keys(D.P)
              .filter((p) => val(p) !== undefined)
              .sort((a, b) => val(b) - val(a))
              .map((p) => `<tr><td>${D.P[p]}</td><td>${fmt(val(p))}</td></tr>`)
              .join(
                "",
              )}</tbody></table></details></div>${S.cmp ? `<div class="veo"><p>En ${esc(D.P[S.cmp])}, ${frase(S.cmp)}. ¿En qué se parecen los dos lugares, y en qué no?</p></div>` : ""}${S.pr === "vacian" && D.mas[S.pv].length ? `<p>Los que más perdieron en ${esc(lugar())}: ${D.mas[S.pv].map((m) => `${esc(m[0])} (${r1(m[1])}% menos)`).join(", ")}.</p>` : ""}<p class="s">${t.d}, ${t.a}. Fuente: ${t.fu}. <a href="https://datina.com.ar/${t.fi}" target="_blank" rel="noopener" style="color:inherit">Ver la ficha en Datina</a></p>${zoom()}`
    }
<h2>${pp || t.b ? "¿Qué no sabés todavía?" : "Este dato no dice todo"}</h2><p>Marcá lo que más te importa averiguar. Te lo vamos a recordar cuando hables con alguien.</p><div class="op">${t.no.map((x, i) => bt("no", i, x, S.no.includes(i))).join("")}</div>
<h2>Tu primera idea</h2>${caja("ini", "¿Por qué creés que pasa? <small>Al final vas a volver a leerla</small>", S.ini, "Creo que es porque…")}${t.med ? mideaca() : ""}${sig("Seguir: escuchar", !pp || S.tit.trim())}`;
  },
  () => {
    const t = T();
    return `<h1>¿Quién lo vive y quién trabaja en esto?</h1><p class="g">Un dato muestra dónde mirar. Las personas cuentan lo que el dato no dice.</p>${S.no.length ? `<div class="veo"><p><b>Querías averiguar:</b> ${S.no.map((i) => t.no[i].toLowerCase()).join(", ")}.</p></div>` : ""}<div class="dos"><div><h3>Con quién hablar</h3><ul>${t.voz.map((x) => `<li>${x}</li>`).join("")}</ul></div><div><h3>Qué preguntar</h3><ol>${t.pre.map((x) => `<li>${x}</li>`).join("")}</ol></div></div><p class="s">No anotes nombres ni preguntes por la salud o los problemas de nadie. ${t.cui || "Si sos menor, acordá la charla con un adulto."}</p>
<div class="dos">${[0, 1].map((i) => `<div><h3>Voz ${i + 1}</h3>${caja(`voz-${i}-q`, "¿Qué relación tiene con el tema?", S.voz[i].q, ["Vecina, enfermero, comerciante", "Quien trabaja en esto"][i], 0)}${caja(`voz-${i}-t`, "¿Qué contó, con sus palabras?", S.voz[i].t)}</div>`).join("")}</div>${caja("sor", "¿Qué no esperabas escuchar?", S.sor)}<div class="fila">${bt("pen", 1, "Todavía no hablé con nadie", S.pen)}</div>${S.pen ? `<p class="s">Podés seguir. En la ficha va a quedar como pendiente, porque sin escuchar a nadie la idea es solo tuya.</p>` : ""}${sig("Seguir: desarmar")}`;
  },
  () => {
    const t = T(),
      n = listas().length;
    return `<h1>¿Por qué pasa?</h1><p class="g">Juntá al menos tres causas posibles. Todavía no hay soluciones.</p><div class="mazo">${GR.map(
      (g, j) =>
        `<div><h3>${g}</h3>${t.ca
          .map(([a, x], i) =>
            a === j
              ? bt(
                  "cau",
                  i,
                  x,
                  S.cau.some((c) => c.t === x),
                )
              : "",
          )
          .join("")}</div>`,
    ).join(
      "",
    )}</div><div class="fila" style="flex-wrap:nowrap"><input id="otra" data-k="otra" maxlength="120" aria-label="Otra causa" placeholder="Otra causa, la tuya" value="${esc(S.otra)}">${bt("suma", 1, "Agregar")}</div>
<p class="s">Las de la lista las escribimos nosotros para empezar. Nadie las comprobó en tu lugar.</p><h2>¿De dónde sale cada una?</h2>${S.cau.length ? S.cau.map((c, i) => `<div class="ca"><p>${esc(c.t)}</p><div class="fila" role="group" aria-label="De dónde sale">${AP.map((a, j) => bt("marca", i + "-" + j, a, c.m === a)).join("")}<select id="dec-${i}" data-d="${i}" aria-label="Quién decide"><option value="">¿Quién decide?</option>${DE.map((x) => `<option${x === c.d ? " selected" : ""}>${x}</option>`).join("")}</select>${bt("saca", i, "Quitar", undefined, "at")}</div></div>`).join("") : "<p>Tocá las causas que te parezcan posibles. Después marcá si son un dato, un testimonio o una sospecha.</p>"}${n > 2 && !S.cau.some((c) => c.m === "Dato") ? `<div class="veo"><p>Las tres son testimonios o sospechas. ¿Hay algún dato que apoye una? Buscalo antes de decidir.</p></div>` : ""}
<h2>¿Qué se prometió ya?</h2>${caja("prom", "Un anuncio, una ordenanza o una obra, con su fecha y en qué quedó", S.prom, "Buscá en noticias, actas o en la página del municipio")}${sig("Seguir: elegir", n > 2, n > 2 ? "" : `Te ${3 - n === 1 ? "falta 1 causa" : "faltan " + (3 - n) + " causas"} con su marca`)}`;
  },
  () => {
    const t = T();
    if (listas().length < 3)
      return `<h1>¿Por dónde podemos entrar?</h1><p class="g">Antes de pensar soluciones hacen falta tres causas, cada una con su marca.</p>${bt("paso", 2, "Volver a las causas", undefined, "ir")}`;
    const c = S.cau[S.foco];
    return `<h1>¿Por dónde podemos entrar?</h1><p class="g">No hace falta resolver todo. Elegí una causa en la que puedas hacer algo, aunque sea chico.</p><div class="op">${S.cau.map((x, i) => bt("foco", i, `${esc(x.t)}<small>${x.m || "Sin marca"}${x.d ? ". Decide: " + x.d.toLowerCase() : ""}</small>`, S.foco === i)).join("")}</div>${
      c
        ? `${/provincia|Nación/.test(c.d) ? `<div class="veo"><p>Esto lo decide ${c.d.toLowerCase().replace("la nación", "la Nación")}. Podés documentar, preguntar y pedir. ¿Qué parte sí está a tu alcance?</p></div>` : ""}<h2>La pregunta</h2>${caja("como", "¿Cómo podríamos…?", S.como, "lograr que cualquiera sepa qué hacer", 0)}${caja("para", "¿Para quién?", S.para, "quienes están en la escuela a la tarde", 0)}
<h2>Tres ideas de tipos distintos</h2><p>Así no termina todo en un afiche o una app. Si te trabás, usá el ejemplo y cambialo.</p><div class="tres">${TI.map((x, i) => `<div>${caja("ideas-" + i, x, S.ideas[i])}${S.ideas[i] ? "" : bt("seed", i, "Usar un ejemplo", undefined, "at")}</div>`).join("")}</div><h2>¿Cuál probás primero?</h2><div class="op">${S.ideas.map((x, i) => (x.trim() ? bt("id", i, esc(x), S.id === i) : "")).join("") || "<p>Escribí al menos una idea.</p>"}</div>${S.id >= 0 && S.ideas[S.id]?.trim() ? caja("afu", "¿A quién deja afuera? <small>Toda idea deja a alguien</small>", S.afu || "", "Quienes no pasan por ahí, quienes viven más lejos, quienes no leen") : ""}`
        : ""
    }${sig("Seguir: probar", S.id >= 0 && S.ideas[S.id]?.trim())}`;
  },
  () => {
    const t = T(),
      o = t.ban.filter((b) => b !== "mapa" || esc_(S.pv).length > 2).filter((b) => b !== "numeros" || metas().length),
      N = {
        mapa: ["En el mapa", "Agregá un hospital y mirá qué escuelas quedan más cerca"],
        numeros: ["Con números", "Elegí una meta y mirá de qué tamaño es el problema"],
        medir: ["Antes y después", "Medí, cambiá una sola cosa y volvé a medir"],
        personas: ["Con personas", "Probá tu idea en chico, con gente de verdad"],
      };
    if (!o.includes(S.ban)) S.ban = o.length === 1 ? o[0] : "";
    return `<h1>¿Qué esperás que pase?</h1><p class="g">Primero escribís lo que esperás. Después probás. Y después cambiás una sola cosa y probás otra vez.</p>${S.id >= 0 ? `<div class="veo"><p><b>Tu idea:</b> ${esc(S.ideas[S.id])}</p></div>` : ""}${o.length > 1 ? `<div class="op">${o.map((b) => bt("ban", b, `${N[b][0]}<small>${N[b][1]}</small>`, S.ban === b)).join("")}</div>` : `<h2>${N[o[0]][0]}</h2><p>${N[o[0]][1]}.</p>`}${S.ban ? BAN[S.ban]() : ""}${S.ban && /mapa|numeros/.test(S.ban) ? `<div class="veo"><p>Esto es una simulación: ayuda a pensar, pero no prueba que tu idea funcione. Para eso hace falta una prueba de verdad.</p></div>` : ""}${sig("Seguir: mover")}`;
  },
  () =>
    `<h1>¿A quién se lo llevamos?</h1><p class="g">Una propuesta sin destinatario se queda en el cuaderno.</p>${caja("hac", "Lo que podemos hacer nosotros", S.hac, "Algo que no necesita permiso de nadie de afuera")}${caja("ped", "Lo que pedimos", S.ped, S.prom.trim() ? "Por ejemplo, en qué estado está lo que se prometió" : "Un dato, una respuesta o una decisión")}<div class="dos"><div>${caja("qui", "¿A quién le toca?", S.qui, S.cau[S.foco]?.d || "La dirección, el municipio, una empresa", 0)}</div><div><label for="fec">¿Cuándo volvemos a preguntar?</label><input type="date" id="fec" data-k="fec" value="${esc(S.fec)}"></div></div><p class="s">Aprobado no es hecho. Anotá por separado cuándo se presentó, cuándo contestaron y cuándo se hizo. Si sos menor, los pedidos los firma la escuela o un adulto.</p>${sig("Seguir: dejar la ficha")}`,
  () =>
    `<h1>¿Qué necesita saber quien siga?</h1>${S.ini.trim() ? `<div class="veo"><p>Al principio pensabas: "${esc(S.ini.trim())}"</p></div>` : ""}${caja("ah", "¿Y ahora? <small>Cambiar de idea es un buen resultado</small>", S.ah || "", "Ahora creo que…")}<h3>Lo que esperabas</h3><div class="fila">${["Se sostuvo", "No se sostuvo", "No alcanza para saber"].map((x, i) => bt("est", i, x, S.est === x)).join("")}</div>${caja("fal", "Lo que queda sin averiguar", S.fal)}<div id="hoja">${hoja(1)}</div><div class="fila">${bt("copiar", 1, "Copiar la ficha", undefined, "ir")}${T().nat ? "" : bt("seguir", 1, "Probar lo mismo en otro lugar")}${bt("cero", 1, "Empezar otro problema", undefined, "at")}</div><p class="s" id="avi" role="status">Otra persona tendría que poder repetir tu prueba leyendo solo esto.</p>`,
];
// ---------------------------------------------------------------- el departamento y lo que se mide en el lugar
const tiraDep = () => {
  const W = 720,
    L = D.DP[S.pv].filter((d) => D.DV[S.pr][d[0]] !== undefined),
    g = (d) => D.DV[S.pr][d[0]],
    v = L.map(g),
    a = Math.min(...v),
    b = Math.max(...v),
    X = (z) => 24 + (b > a ? (z - a) / (b - a) : 0.5) * (W - 48),
    y = dep();
  return `<svg viewBox="0 0 ${W} 96" style="display:block;width:100%" role="img" aria-label="Departamentos de ${esc(lugar())} ordenados de menor a mayor${y ? `. ${esc(y[1])}: ${fmt(g(y))}` : ""}"><path d="M24 52H${W - 24}" stroke="var(--line)" stroke-width="2"/>${L.sort(
    (p, q) => (p[0] === S.dp) - (q[0] === S.dp),
  )
    .map(
      (d) =>
        `<circle data-dp="${d[0]}" cx="${X(g(d)).toFixed(1)}" cy="52" r="${d[0] === S.dp ? 11 : 6}" fill="${d[0] === S.dp ? "var(--sun)" : "var(--near)"}" fill-opacity="${d[0] === S.dp ? 1 : 0.5}" stroke="${d[0] === S.dp ? "#17202a" : "var(--bg)"}" style="cursor:pointer"><title>${esc(d[1])}, ${fmt(g(d))}</title></circle>`,
    )
    .join(
      "",
    )}${y ? `<text x="${Math.max(8, Math.min(W - 8, X(g(y))))}" y="26" text-anchor="${X(g(y)) < 150 ? "start" : X(g(y)) > W - 150 ? "end" : "middle"}">${esc(y[1])}, ${fmt(g(y))}</text>` : ""}<text x="24" y="86" style="font-weight:400">${fmt(a)}</text><text x="${W - 24}" y="86" text-anchor="end" style="font-weight:400">${fmt(b)}</text></svg>`;
};
const zoom = () =>
  !hayDep()
    ? ""
    : `<h2>Más cerca</h2><p>El promedio de la provincia esconde diferencias. Cada punto es un departamento${S.pv === "02" ? " o comuna" : S.pv === "06" ? " o partido" : ""}.</p><label for="dp">Elegí el tuyo</label>${sel(
        "dp",
        D.DP[S.pv].filter((d) => D.DV[S.pr][d[0]] !== undefined).map((d) => [d[0], d[1]]),
        S.dp,
        "Trabajar con toda la provincia",
      )}${tiraDep()}${dep() ? `<div class="veo"><p>En ${esc(dep()[1])}, ${fraseDe(cur())}. De acá en adelante trabajás con este lugar.</p></div>` : ""}`;
const cinco = (k) => {
  const a = S.med[k],
    n = nums(a),
    m = Math.max(1, ...nums(S.med.a), ...nums(S.med.b));
  return `<div class="dias">${a.map((_, i) => `<div><div class="col"><i style="height:${num(a[i]) === null ? 0 : Math.max(2, (100 * num(a[i])) / m)}%;background:${k === "a" ? "var(--near)" : "var(--sun)"}"></i></div><label for="med-${k}-${i}">${T().med.dia || "Día"} ${i + 1}</label><input id="med-${k}-${i}" data-k="med-${k}-${i}" inputmode="decimal" maxlength="6" value="${esc(a[i])}"></div>`).join("")}</div>${n.length ? `<p class="res">${dice(k)}${n.length < 5 ? `, con ${n.length} ${n.length === 1 ? "medición" : "mediciones"}` : ""}</p>` : ""}`;
};
const varias = (k) => {
  const a = S.med["p" + k],
    v = medido(k);
  return `<div class="dos">${[`¿Cuánt${/^(avisos|estudiantes)/.test(unidad()) ? "o" : "a"}s ${unidad() || "preguntaste o miraste"}, en total?`, "¿En cuántos casos se cumple?"].map((t, i) => `<div><label for="med-p${k}-${i}">${t}</label><input id="med-p${k}-${i}" data-k="med-p${k}-${i}" inputmode="numeric" maxlength="5" value="${esc(a[i])}"></div>`).join("")}</div>${mal2(k) ? `<div class="veo"><p>No pueden ser más que el total. Revisá los dos números.</p></div>` : v === null ? "" : `<div class="cien" role="img" aria-label="${r1(v)} de cada 10"><i style="width:${v * 10}%;background:${k === "a" ? "var(--near)" : "var(--sun)"}"></i><i style="flex:1;background:var(--line)"></i></div><p class="res">${dice(k)}</p>`}`;
};
const toma = (k) => (esP() ? varias(k) : cinco(k)),
  uni = () => (esP() ? "de cada 10" : `${unidad()} en promedio`.trim());
const mideaca = () => {
  const m = T().med,
    solo = T().b || S.pr === "propio";
  return `<h2>${solo ? "Hacé el dato" : "¿Y acá?"}</h2><p>${solo ? "Nadie lo midió, así que tu número va a ser el primero." : "El dato de arriba no dice qué pasa donde estás. Medí algo que sí puedas contar. No hace falta terminarlo hoy: podés seguir y volver."}</p>${caja("med-que", "¿Qué vas a contar?", S.med.que || m.que, "Siempre lo mismo y de la misma manera")}<div class="fila" role="group" aria-label="Cómo lo vas a contar">${bt("modo", "d", `Contar cinco ${m.dia ? "lluvias" : "días"}`, !esP())}${bt("modo", "p", "Preguntar o mirar varias", esP())}</div>${caja("med-esp", `¿Cuánto esperás que dé? <small>${uni()}, antes de medir</small>`, S.med.esp, "", 0)}<h3>Lo que mediste</h3>${toma("a")}<p class="s">${esP() ? "Anotá solo cuántas, sin nombres." : `Volvé cuando tengas los cinco.`} Los datos quedan en esta pestaña: anotalos también en papel.</p>`;
};
// ---------------------------------------------------------------- las cuatro pruebas

const esc_ = (p) => D.S[p] || [];
// las respuestas posibles de la predicción en el mapa, con lo que cubre cada una
const CU = [
  ["Ninguna", 0, 0],
  ["Menos de una de cada cuatro", 0.0001, 0.25],
  ["Entre una de cada cuatro y la mitad", 0.25, 0.5],
  ["Más de la mitad", 0.5, 1.01],
];
// a cuántos kilómetros se llama lejos: lo elige quien lo usa y, si no, el corte más grande con al menos ocho escuelas
const corte = () => S.corte || [50, 30, 20, 10].find((c) => esc_(S.pv).filter((s) => s[2] > c).length >= 8) || 10;
const mide = (n) => {
  const e = esc_(S.pv),
    q = n && e.find((s) => s[3] === n && !s[4]),
    k = e.map((s) => (q ? Math.min(s[2], km(s, q)) : s[2])),
    m = Math.max(...k);
  return { k, q, l: k.filter((x) => x > corte()).length, m, w: e[k.indexOf(m)][3] };
};
const acer = (b, m) => {
  const d = b.l - m.l;
  return d === 1 ? "1 escuela deja de quedar lejos" : d ? `${d} escuelas dejan de quedar lejos` : "Ninguna escuela deja de quedar lejos";
};
const juicio = () => {
  const b = medido("b"),
    g = num(S.med.meta);
  return b === null || g === null ? null : T().med.mejor === "baja" ? b <= g : b >= g;
};
// cada prueba es una función que arma su pantalla: medir, mapa, numeros y personas
const BAN = {
  medir: () => {
    const m = T().med,
      a = medido("a"),
      b = medido("b"),
      j = juicio();
    return `<h2>Medí, cambiá una cosa y volvé a medir</h2><div class="pru"><h3>Antes</h3><p>${esc(S.med.que || m.que || "Lo que decidiste contar")}</p>${toma("a")}${a !== null && S.med.esp.trim() ? `<p>Esperabas ${esc(S.med.esp)}. ¿Qué no habías tenido en cuenta?</p>` : ""}</div><div class="pru"><h3>El cambio</h3>${caja("med-cam", "¿Qué vas a cambiar? <small>Una sola cosa</small>", S.med.cam, S.ideas[S.id] || "", 0)}${caja("med-meta", `${esP() ? "¿Con cuántas de cada 10" : "¿Con cuánto"} dirías que funcionó? <small>${m.mejor === "baja" ? "ese número o menos" : "ese número o más"}, decidido antes</small>`, S.med.meta, "", 0)}</div><div class="pru"><h3>Después</h3>${S.med.cam.trim() && num(S.med.meta) !== null && a !== null ? toma("b") : "<p>Se completa cuando estén la primera medición, el cambio y el número que buscás.</p>"}${j === null || a === null ? "" : `<p><b>De ${r1(a)} a ${r1(b)} ${uni()}.</b> ${esP() && num(S.med.pa[0]) !== num(S.med.pb[0]) ? "El total no es el mismo las dos veces: si cambió a quiénes les preguntaste, la diferencia puede venir de ahí. " : ""}${j ? "Llegó a lo que fijaste antes." : "No llegó a lo que fijaste antes. Es información, no un fracaso."}</p>${caja("med-otra", `¿Qué más cambió entre una ${esP() ? "vez" : "semana"} y la otra?`, S.med.otra, "Llovió, hubo feriado, faltó gente")}<p class="s">Si cambió algo más, no se sabe cuál de las dos cosas influyó. Repetirlo otra vez ayuda.</p>`}</div>`;
  },
  mapa: () => {
    const e = esc_(S.pv),
      c = corte(),
      b = mide(),
      ap = e.filter((s) => s[4]).length,
      t = S.map[0].ok ? 1 : 0,
      a = S.map[t],
      g = D.G[S.pv],
      z = g.flat(),
      la = z.map((x) => x[0]),
      lo = z.map((x) => x[1]),
      y1 = Math.max(...la),
      y0 = Math.min(...la),
      x0 = Math.min(...lo),
      x1 = Math.max(...lo),
      C = Math.cos((((y0 + y1) / 2) * Math.PI) / 180),
      K = Math.min(660 / ((x1 - x0) * C), 500 / (y1 - y0)),
      W = (x1 - x0) * C * K + 40,
      H = (y1 - y0) * K + 40,
      X = (p) => 20 + (p[1] - x0) * C * K,
      Y = (p) => 20 + (y1 - p[0]) * K,
      r = K / 111.195,
      ver = a.ok ? mide(a.n) : t && !a.n ? mide(S.map[0].n) : b;
    MB = { e, X, Y, t };
    const pin = (n, tx, o) => {
      const q = e.find((s) => s[3] === n && !s[4]);
      if (!q) return "";
      return `<circle cx="${X(q)}" cy="${Y(q)}" r="${c * r}" fill="var(--near)" fill-opacity=".18" stroke="var(--deep)" stroke-width="2" stroke-dasharray="6 5"/><g transform="translate(${X(q)} ${Y(q)})" opacity="${o}"><rect x="-10" y="-10" width="20" height="20" rx="3" fill="var(--deep)"/><path d="M0-6V6M-6 0H6" stroke="var(--bg)" stroke-width="3.5"/></g><text x="${X(q) + (X(q) > W * 0.6 ? -15 : 15)}" y="${Y(q) + 5}" text-anchor="${X(q) > W * 0.6 ? "end" : "start"}">${esc(tx)}</text>`;
    };
    const L = [...new Set(e.filter((s) => !s[4]).map((s) => s[3]))].sort((a, b) => a.localeCompare(b, "es"));
    const res = (i) => {
      const m = mide(S.map[i].n),
        d = b.l - m.l,
        p = CU[S.map[i].r],
        f = d / b.l,
        ok = f >= p[1] && f <= p[2];
      return `<p class="res">${acer(b, m)}</p><p>Eran ${b.l} a más de ${c} km y quedan ${m.l}. ${ok ? "Es lo que esperabas." : `Esperabas "${p[0].toLowerCase()}". ¿Qué no habías tenido en cuenta?`} La más lejana ${m.m < b.m - 0.05 || m.w !== b.w ? `pasa a ser la de ${esc(m.w)}, a ${r1(m.m)} km` : `sigue siendo la de ${esc(b.w)}, a ${r1(b.m)} km`}.</p>`;
    };
    return `<h2>¿Dónde pondrías un hospital más?</h2><p>¿A qué distancia es "lejos"? Lo decidís vos, y cambia el resultado.</p><div class="fila">${[10, 20, 30, 50].map((x) => `<button type="button" id="b-corte-${x}" data-a="corte" data-x="${x}" aria-pressed="${x === c}"${S.map[0].ok ? " disabled" : ""}>${x} km</button>`).join("")}</div><svg id="mb" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" role="img" aria-label="Mapa de ${esc(lugar())} con sus secundarias rurales y los hospitales"><path d="${pd(g, X, Y)}" fill="var(--land)" stroke="var(--edge)"/>${D.H.filter(
      (h) => X(h) > 4 && X(h) < W - 4 && Y(h) > 4 && Y(h) < H - 4,
    )
      .map(
        (h) =>
          `<g transform="translate(${X(h).toFixed(0)} ${Y(h).toFixed(0)})"><rect x="-6" y="-6" width="12" height="12" rx="2" fill="#fff" stroke="#17202a"/><path d="M0-3.5V3.5M-3.5 0H3.5" stroke="#17202a" stroke-width="2"/></g>`,
      )
      .join("")}${e
      .map((s, i) => [s, ver.k[i] > c])
      .sort((a, b) => a[1] - b[1])
      .map(
        ([s, l]) =>
          `<circle cx="${X(s).toFixed(1)}" cy="${Y(s).toFixed(1)}" r="${l ? 5.5 : 4}" fill="${l ? "var(--sun)" : "var(--near)"}" stroke="${l ? "#17202a" : "var(--bg)"}"/>`,
      )
      .join(
        "",
      )}${S.map.map((q, i) => (i <= t && q.n && !(t && !i) ? pin(q.n, q.n, 1) : "")).join("")}</svg><p class="cl"><span><i style="background:var(--sun);border-radius:50%"></i>Secundaria rural a más de ${c} km</span><span><i style="background:var(--near);border-radius:50%"></i>Más cerca</span><span><i style="background:#fff"></i>Hospital público</span></p>
${S.map[0].ok ? `<div class="pru"><h3>Prueba 1: ${esc(S.map[0].n)}</h3>${res(0)}</div>` : ""}${
      b.l
        ? `<div class="pru"><h3>${t ? "Prueba 2: cambiá solo el lugar" : "Prueba 1"}</h3><p>Hoy son ${b.l} de ${e.length} las secundarias rurales a más de ${c} km. Tocá el mapa o elegí de la lista.</p>${
            a.ok
              ? `<p><b>${esc(a.n)}</b></p>${res(t)}<div class="fila">${bt("remapa", 1, "Cambiar la prueba 2")}</div>`
              : `<label for="lug">Lugar</label>${sel(
                  "lug",
                  L.filter((n) => !t || n !== S.map[0].n).map((n) => [n, n]),
                  a.n,
                  "Elegir",
                )}${a.n ? `<h3>De las ${b.l} que están lejos, ¿cuántas se acercarían?</h3><div class="op">${CU.map((x, i) => bt("rmapa", i, x[0], a.r === i)).join("")}</div><div class="fila">${`<button type="button" class="ir" id="b-vmapa" data-a="vmapa" data-x="1"${a.r < 0 ? " disabled" : ""}>Ver qué pasa</button>`}</div>` : ""}`
          }${t ? bt("remapa", 0, "Empezar de nuevo", undefined, "at") : ""}</div>`
        : `<p>Ninguna está a más de ${c} km. Probá con una distancia menor.</p>`
    }<p class="s">Distancia en línea recta, no por camino. No cuenta salitas.${ap ? ` ${ap} de las ${e.length} escuelas están ubicadas de forma aproximada.` : ""}</p>`;
  },
  numeros: () => {
    const M = metas(),
      t = S.num[0].ok ? 1 : 0,
      u = T().u,
      tr = S.pr === "transito",
      mo = S.pr === "monte",
      q = cubos();
    const res = (i) => {
      const g = M.find((m) => m.k === S.num[i].g),
        p = q[S.num[i].r],
        ok = g.n >= p[1] && g.n < p[2],
        v = cur(),
        hoy = T().mal ? 100 - v : v,
        mas = g.b;
      return `<p class="res">${g.n < 1 ? "Menos de 1" : nf(g.n)} ${u[1]}${tr ? " menos" : mo ? " que no se perderían" : ""}</p><p>${ok ? "Es lo que esperabas." : `Esperabas ${p[0].toLowerCase()}. ¿Te sorprende el tamaño?`} ${g.x || ""}</p>${tr || mo ? "" : `<div class="cien" role="img" aria-label="De cada 100: ${r1(hoy)} hoy, ${r1(mas)} más con la meta"><i style="width:${hoy}%;background:var(--near)"></i><i style="width:${mas}%;background:var(--sun)"></i><i style="flex:1;background:var(--line)"></i></div><p class="cl"><span><i style="background:var(--near)"></i>${r1(hoy)} de cada 100, hoy ${T().tiene}</span><span><i style="background:var(--sun)"></i>${r1(mas)} más, con la meta</span><span><i style="background:var(--line)"></i>${r1(Math.max(0, 100 - hoy - mas))}, ${T().falta} todavía</span></p>`}`;
    };
    const a = S.num[t];
    return `<h2>¿De qué tamaño es?</h2><p>En ${esc(sitio())}, ${fraseDe(cur())}. Elegí una meta.</p>${t ? `<div class="pru"><h3>Prueba 1: ${mi(M.find((m) => m.k === S.num[0].g).t)}</h3>${res(0)}</div>` : ""}<div class="pru"><h3>${t ? "Prueba 2: cambiá solo la meta" : "Prueba 1"}</h3>${
      a.ok
        ? `<p><b>${M.find((m) => m.k === a.g).t}</b></p>${res(t)}<div class="fila">${bt("renum", 1, "Cambiar la prueba 2")}</div>`
        : `<div class="op">${M.filter((m) => !t || m.k !== S.num[0].g)
            .map((m) => bt("gnum", m.k, m.t, a.g === m.k))
            .join(
              "",
            )}</div>${a.g ? `<h3>¿Cuánt${/^(hogares|estudiantes)/.test(u[1]) ? "o" : "a"}s ${u[1]} serían?</h3>` + `<div class="op">${q.map((x, i) => bt("rnum", i, x[0], a.r === i)).join("")}</div><div class="fila"><button type="button" class="ir" id="b-vnum" data-a="vnum" data-x="1"${a.r < 0 ? " disabled" : ""}>Ver qué pasa</button></div>` : ""}`
    }${t ? bt("renum", 0, "Empezar de nuevo", undefined, "at") : ""}</div>${S.num[1].ok ? `<p>¿Cuál de las dos metas les pedirías a quienes deciden? ¿Qué parte de eso cambia tu idea?</p>` : ""}`;
  },
  personas: () => {
    const p = S.per,
      o = (x) => Array.from({ length: p.n + 1 }, (_, i) => [String(i), String(i)]),
      ju = (r) => (r === "" ? "" : +r >= p.m ? "Funcionó según lo que fijaste antes." : "No llegó a lo que fijaste antes. Es información, no un fracaso.");
    return `<h2>Una prueba en chico</h2>${caja("per-que", "¿Qué le vas a mostrar o pedir a la gente?", p.que, "Una versión barata de la idea: un cartel en papel, una lista, un aviso, una semana de prueba")}<div class="dos"><div><label for="pn">¿Con cuántas personas?</label>${sel(
      "pn",
      [3, 4, 5, 6, 8, 10].map((x) => [String(x), String(x)]),
      String(p.n),
    )}</div><div><label for="pm">¿Cuántas tienen que lograrlo para decir que funciona?</label>${sel(
      "pm",
      Array.from({ length: p.n }, (_, i) => [String(i + 1), String(i + 1)]),
      String(p.m),
    )}</div></div><p class="s">Fijalo antes de probar. Elegí personas que no sepan de qué se trata, y no hagas llamadas de emergencia ni pruebas riesgosas.</p>
<div class="pru"><h3>Primera versión</h3><label for="r1">¿Cuántas lo lograron?</label>${sel("r1", o(), p.r1, "Todavía no la probé")}${p.r1 !== "" ? `<p class="res">${p.r1} de ${p.n}</p><p>${ju(p.r1)}</p>${caja("per-cam", "¿Qué vas a cambiar? <small>Una sola cosa</small>", p.cam)}` : ""}</div>${p.r1 !== "" ? `<div class="pru"><h3>Segunda versión</h3><label for="r2">¿Cuántas lo lograron?</label>${sel("r2", o(), p.r2, "Todavía no la probé")}${p.r2 !== "" ? `<p class="res">${p.r1} de ${p.n}, y después ${p.r2} de ${p.n}</p><p>${ju(p.r2)} Con tan pocas personas es una pista, no una prueba definitiva.</p>` : ""}</div>` : ""}`;
  },
};
let MB = null;
// las metas de "Con números" y las respuestas posibles de la predicción
const metas = () => {
  const k = S.pr,
    v = cur();
  if (!T().u || v === undefined) return [];
  const pv = Object.keys(D.P).filter((p) => p !== S.pv),
    n0 = val("00"),
    mal = T().mal,
    M = [];
  if (k === "monte") {
    const r = D.pier[S.pv];
    return r > 0
      ? [
          { k: "mit", t: "Perder a la mitad del ritmo", n: r * 5, x: `Entre 1985 y 2025 se perdieron, en promedio, ${nf(r)} hectáreas por año.` },
          {
            k: "nada",
            t: "No perder más",
            n: r * 10,
            x: `Entre 1985 y 2025 se perdieron, en promedio, ${nf(r)} hectáreas por año. El ritmo de los últimos años puede ser otro.`,
          },
        ]
      : [];
  }
  const dp = dep(),
    ld = dp ? D.DP[S.pv].filter((d) => d[0] !== S.dp && D.DV[k][d[0]] !== undefined) : [];
  const me = pv.reduce((a, b) => ((mal ? val(b) < val(a) : val(b) > val(a)) ? b : a)),
    base = k === "transito" ? D.muer[S.pv] / v : T().mil ? 10 : (dp ? dp[2] : D.hog[S.pv]) / 100,
    f = (x) => (mal ? v - x : x - v),
    lack = mal ? v : 100 - v,
    añ = (b) =>
      k === "cloaca" && b > 0
        ? D.ritmo[S.pv] > 0.02
          ? `Al ritmo de 2010 a 2022, llevaría unos ${nf(b / D.ritmo[S.pv])} años.`
          : "Entre 2010 y 2022 esa parte casi no creció o bajó."
        : "",
    ad = (kk, t, b) => {
      if (b > 0.05)
        M.push({
          k: kk,
          t,
          b,
          n: b * base,
          x: (k === "transito" ? `Hoy son ${nf(D.muer[S.pv])} por año. ` : T().mil ? "" : `Es ${r1(b)} de cada 100 hogares del lugar. `) + añ(b),
        });
    };
  if (dp) ad("prov", `Llegar al nivel de ${D.P[S.pv]}`, f(val()));
  ad("pais", "Llegar al nivel del país", f(n0));
  if (!dp) ad("mejor", `Llegar al nivel de ${D.P[me]}`, f(val(me)));
  else if (ld.length) {
    const z = ld.reduce((a, b) => ((mal ? D.DV[k][b[0]] < D.DV[k][a[0]] : D.DV[k][b[0]] > D.DV[k][a[0]]) ? b : a));
    ad("mejor", `Llegar al nivel de ${z[1]}`, f(D.DV[k][z[0]]));
  }
  ad(
    "mit",
    k === "transito" ? "Bajar a la mitad" : k === "abandono" ? "Que dejen la mitad" : mal ? "Que les pase a la mitad" : "Que les falte a la mitad",
    lack / 2,
  );
  return M;
};
const cubos = () =>
  S.pr === "monte"
    ? [
        ["Menos de 10.000", 0, 1e4],
        ["De 10.000 a 100.000", 1e4, 1e5],
        ["De 100.000 a 500.000", 1e5, 5e5],
        ["Más de 500.000", 5e5, 1e12],
      ]
    : S.pr === "transito"
      ? [
          ["Menos de 10", 0, 10],
          ["De 10 a 50", 10, 50],
          ["De 50 a 200", 50, 200],
          ["Más de 200", 200, 1e9],
        ]
      : T().mil
        ? [
            ["Menos de 20", 0, 20],
            ["De 20 a 50", 20, 50],
            ["De 50 a 100", 50, 100],
            ["Más de 100", 100, 1e9],
          ]
        : dep()
          ? [
              ["Menos de 100", 0, 100],
              ["De 100 a 1.000", 100, 1e3],
              ["De 1.000 a 10.000", 1e3, 1e4],
              ["Más de 10.000", 1e4, 1e12],
            ]
          : [
              ["Menos de 10.000", 0, 1e4],
              ["De 10.000 a 50.000", 1e4, 5e4],
              ["De 50.000 a 200.000", 5e4, 2e5],
              ["Más de 200.000", 2e5, 1e12],
            ];
// ---------------------------------------------------------------- la ficha
const ficha = () => {
  const t = T(),
    o = [],
    pr = S.pr === "propio",
    ad = (h, x) => o.push([h, x]),
    p = S.per;
  ad(
    "El problema",
    pr
      ? S.dat.trim()
      : !t.d
        ? t.hecho
          ? `${t.hecho} ${t.fu}.`
          : t.q
        : val() === undefined
          ? ""
          : `${dep() ? `En ${dep()[1]}, ${fraseDe(cur())}. ` : ""}En ${lugar()}, ${frase()}.${S.cmp ? ` En ${D.P[S.cmp]}, ${frase(S.cmp)}.` : ""} ${t.d}, ${t.a}. ${t.fu}.`,
  );
  if (medido("a") !== null) {
    const n = nums(S.med.a).length;
    ad(
      "Lo que medimos",
      `${S.med.que || t.med.que || "Nuestra medición"}: ${dice("a")}${esP() ? "" : `, con ${n} ${n === 1 ? "medición" : "mediciones"}`}.${S.med.esp.trim() ? ` Esperábamos ${S.med.esp.trim()}.` : ""}`,
    );
  }
  ad("Lo que el dato no dice", S.no.map((i) => t.no[i]).join(". "));
  ad(
    "A quién escuchamos",
    [...S.voz.filter((v) => v.t.trim()).map((v) => `${v.q.trim() || "Una persona"}: "${v.t.trim()}"`), S.sor.trim() && "No esperábamos: " + S.sor.trim()]
      .filter(Boolean)
      .join(". ") || (S.pen ? "Pendiente: todavía no hablamos con nadie" : ""),
  );
  ad("Causas posibles", S.cau.map((c) => `${c.t}${c.m ? " (" + c.m.toLowerCase() + ")" : ""}`).join(". "));
  if (S.prom.trim()) ad("Lo que ya se prometió", S.prom.trim());
  ad("La pregunta", S.como.trim() ? `¿Cómo podríamos ${S.como.trim()}${S.para.trim() ? " para " + S.para.trim() : ""}?` : "");
  ad("La idea que probamos", S.id >= 0 ? S.ideas[S.id].trim() : "");
  ad("A quién deja afuera", (S.afu || "").trim());
  const e = [];
  if (S.pr === "hospital" && S.map[0].ok) {
    const b = mide();
    S.map.forEach((a, i) => {
      if (a.ok)
        e.push(
          `Mapa, prueba ${i + 1}, un hospital más en ${a.n}: esperábamos que se acercaran ${CU[a.r][0].toLowerCase()} y ${acer(b, mide(a.n)).toLowerCase()} (de ${b.l} a más de ${corte()} km)`,
        );
    });
  }
  if (S.num[0].ok && metas().length)
    S.num.forEach((a, i) => {
      const g = metas().find((m) => m.k === a.g);
      if (a.ok && g) e.push(`Números, prueba ${i + 1}, ${mi(g.t)}: esperábamos ${cubos()[a.r][0].toLowerCase()} y dio ${nf(g.n)} ${t.u[1]}`);
    });
  if (p.que.trim() || p.r1 !== "")
    e.push(
      `Con personas: ${p.que.trim() || "mostramos la idea"}. Funciona si lo logran ${p.m} de ${p.n}. ${p.r1 === "" ? "Falta probarlo" : `Primera versión, ${p.r1} de ${p.n}`}${p.cam.trim() ? `. Cambiamos: ${p.cam.trim()}` : ""}${p.r2 !== "" ? `. Segunda versión, ${p.r2} de ${p.n}` : ""}`,
    );
  if (juicio() !== null && medido("a") !== null)
    e.unshift(
      `Antes y después: ${S.med.cam.trim()}. Íbamos a decir que funcionó con ${S.med.meta} ${esP() ? "de cada 10 " : unidad() && unidad() + " "}${t.med.mejor === "baja" ? "o menos" : "o más"}. Pasó de ${r1(medido("a"))} a ${r1(medido("b"))} ${esP() ? "de cada 10" : "en promedio"}, así que ${juicio() ? "llegó" : "no llegó"}${S.med.otra.trim() ? `. También cambió: ${S.med.otra.trim()}` : ""}`,
    );
  ad("Las pruebas", e.join(". "));
  ad(
    "A quién se lo llevamos",
    [
      S.hac.trim() && "Hacemos: " + S.hac.trim(),
      S.ped.trim() && "Pedimos: " + S.ped.trim(),
      S.qui.trim() && "A: " + S.qui.trim(),
      S.fec && "Volvemos a preguntar el " + S.fec.split("-").reverse().join("/"),
    ]
      .filter(Boolean)
      .join(". "),
  );
  ad(
    "Qué cambió en nosotros",
    [
      S.ini.trim() && `Creíamos: "${S.ini.trim()}"`,
      (S.ah || "").trim() && `Ahora creemos: "${S.ah.trim()}"`,
      S.est && "Lo que esperábamos: " + S.est.toLowerCase(),
    ]
      .filter(Boolean)
      .join(". "),
  );
  ad("Lo que queda para quien siga", S.fal.trim());
  return o.map(([h, x]) => [h, x.replace(/([.?!]"?)\. /g, "$1 ").replace(/\.\.+/g, ".")]);
};
const hoja = (todo) =>
  `<h2>${esc(titulo())}</h2><p class="v">${esc(sitio())}${S.ej ? ". Ejemplo inventado, con datos reales" : ""}</p>${ficha()
    .map(([h, x]) => (x ? `<h3>${h}</h3><p>${esc(x)}</p>` : todo ? `<h3>${h}</h3><p class="v">Sin completar</p>` : ""))
    .join("")}${!todo && ficha().every((f) => !f[1]) ? '<p class="v">Se va a ir escribiendo sola mientras trabajás.</p>' : ""}`;
// si cada paso ya tiene lo suyo, para marcarlo en la barra
const hecho = (i) =>
  [
    S.ini.trim() && (S.pr !== "propio" || S.tit.trim()),
    S.pen || S.voz.some((v) => v.t.trim()),
    listas().length > 2,
    S.id >= 0,
    S.map[0].ok || S.num[0].ok || S.per.r1 !== "" || medido("b") !== null,
    S.hac.trim() || S.ped.trim(),
    S.est,
  ][i];
// ---------------------------------------------------------------- el dibujo y lo que pasa al tocar
const dib = () => {
  const f = document.activeElement?.id,
    y = $("hoja")?.scrollTop;
  let h;
  if (S.v < 0) h = inicio();
  else {
    const P = PASOS[S.v];
    h = `<header id="top"><div class="l1">${bt("paso", -1, "Problemas", undefined, "at")}<b>${esc(titulo())}, ${esc(T().nat ? lugar() : sitio())}</b><button type="button" id="verh" data-a="verh" data-x="1">Ver la ficha</button>${bt("doc", 1, "Guía docente", S.doc)}</div><nav id="pasos" aria-label="Pasos">${PASOS.map((p, i) => `<button type="button" id="p-${i}" data-a="paso" data-x="${i}" class="${hecho(i) ? "ok" : ""}"${i === S.v ? ' aria-current="step"' : ""}>${p[0]}</button>`).join("")}</nav></header><div id="tra"><main id="zona" tabindex="-1">${S.doc ? `<aside class="doc"><h3>Para el docente: unos ${P[2]} minutos${S.v === 1 ? ", entre clases" : ""}</h3><p><b>Qué conviene decir.</b> ${P[3]}</p><p><b>Dónde se traban.</b> ${P[4]}</p>${T().cui ? `<p><b>Cuidado con este tema.</b> ${T().cui}</p>` : ""}<p><b>De dónde sale este paso.</b> ${P[5]}</p></aside>` : ""}${V[S.v]()}</main><section id="lado" aria-label="Tu ficha" class="${LA ? "ab" : ""}">${S.v === 6 ? "" : `<div id="hoja" tabindex="0">${hoja()}</div>`}</section></div>`;
  }
  $("app").innerHTML = h;
  if (S.v === 6) (($("tra").style.gridTemplateColumns = "minmax(0,1fr)"), $("lado").remove());
  if (y && $("hoja")) $("hoja").scrollTop = y;
  if (f && $(f)) $(f).focus({ preventScroll: true });
  $("pasos")?.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest", inline: "center" });
  guarda();
};
let LA = 0;
const ir = (v) => {
  S.v = v;
  LA = 0;
  dib();
  scrollTo(0, 0);
  if (v >= 0) $("zona").focus({ preventScroll: true });
};
const limpia = () => {
  let k = S.pr;
  if (TEMAS[k].nat && TEMAS[k].p !== S.pv) k = deCat("aca", S.pv)[0] || "internet";
  S = Object.assign(nuevo(k, S.pv), { doc: S.doc, cat: S.cat });
};
// el ejemplo terminado: los datos son reales, y el curso y lo que averigua, inventados
const ejemplo = () => {
  S = Object.assign(nuevo("hospital", "38"), {
    cat: "prov",
    ej: 1,
    cmp: "66",
    no: [0, 3],
    ini: "Falta un hospital más cerca.",
    voz: [
      { q: "Una preceptora", t: "La última vez estuvimos diez minutos buscando a quién llamar" },
      { q: "Un enfermero de la salita", t: "Muchas veces nos avisan tarde, y nosotros tenemos la radio" },
    ],
    sor: "La salita puede pedir la ambulancia más rápido que la escuela",
    cau: [
      { t: "La población está muy repartida", m: "Dato", d: "No sabemos" },
      { t: "Nadie sabe a quién llamar primero", m: "Testimonio", d: "La escuela" },
      { t: "Pasa poco transporte", m: "Sospecha", d: "La provincia" },
    ],
    prom: "Un anuncio viejo de arreglo del camino. No encontramos en qué quedó",
    foco: 1,
    como: "lograr que cualquiera sepa qué hacer en los primeros cinco minutos",
    para: "quienes están en la escuela",
    ideas: ["Un cartel con los pasos y los teléfonos", "Un turno fijo de la enfermera en la escuela", "Un acuerdo con la salita sobre quién avisa"],
    id: 0,
    afu: "Quienes no pasan por la escuela y quienes todavía no leen",
    ban: "personas",
    corte: 30,
    map: [
      { n: "Casa Colorada", r: 1, ok: 1 },
      { n: "Valle Grande", r: 1, ok: 1 },
    ],
    per: {
      que: "Un cartel en papel. Cada persona tiene que decir a quién llamaría primero, sin llamar",
      n: 5,
      m: 4,
      r1: "2",
      cam: "La salita va primera, con letra grande",
      r2: "5",
    },
    hac: "Dejar el cartel corregido en la dirección y en el patio",
    ped: "Saber en qué estado está el arreglo del camino",
    qui: "El municipio",
    fec: "2027-06-15",
    ah: "También era que nadie sabía qué hacer.",
    est: "No alcanza para saber",
    fal: "Si el cartel se entiende en una urgencia de verdad, y cuánto tarda la ambulancia",
  });
  ir(6);
};
// lo que hace cada botón: data-a es el nombre y data-x, con qué
const A = {
  cat: (x) => {
    S.cat = x;
    const L = deCat(x, S.pv);
    if (S.pr !== "propio" && !L.includes(S.pr)) {
      S.pr = L[0] || S.pr;
      limpia();
    }
    dib();
  },
  tema: (x) => {
    if (x !== S.pr) {
      S.pr = x;
      limpia();
    }
    dib();
  },
  ir: () => ir(0),
  paso: (x) => {
    if (+x < 0 && S.ej) S = nuevo();
    ir(+x);
  },
  ejemplo,
  doc: () => {
    S.doc = S.doc ? 0 : 1;
    dib();
  },
  verh: () => {
    LA = !LA;
    dib();
    if (LA) $("lado").scrollIntoView();
  },
  no: (x) => {
    x = +x;
    S.no = S.no.includes(x) ? S.no.filter((i) => i !== x) : [...S.no, x];
    dib();
  },
  pen: () => {
    S.pen = S.pen ? 0 : 1;
    dib();
  },
  cau: (x) => {
    const t = T().ca[+x][1],
      i = S.cau.findIndex((c) => c.t === t);
    if (i < 0) S.cau.push({ t, m: "", d: "" });
    else quita(i);
    dib();
  },
  suma: () => {
    const t = S.otra.trim();
    if (t && !S.cau.some((c) => c.t === t)) S.cau.push({ t, m: "", d: "" });
    S.otra = "";
    dib();
  },
  saca: (x) => {
    quita(+x);
    dib();
  },
  marca: (x) => {
    const [i, j] = x.split("-");
    S.cau[i].m = AP[j];
    dib();
  },
  foco: (x) => {
    S.foco = +x;
    dib();
  },
  seed: (x) => {
    S.ideas[x] = T().id[x];
    dib();
    $("ideas-" + x).focus();
  },
  id: (x) => {
    S.id = +x;
    dib();
  },
  ban: (x) => {
    S.ban = x;
    dib();
  },
  modo: (x) => {
    S.med.modo = x;
    dib();
  },
  corte: (x) => {
    S.corte = +x;
    S.map = nuevo().map;
    dib();
  },
  rmapa: (x) => {
    S.map[MB.t].r = +x;
    dib();
  },
  vmapa: () => {
    S.map[MB.t].ok = 1;
    dib();
  },
  remapa: (x) => {
    if (+x) S.map[1] = { n: "", r: -1, ok: 0 };
    else S.map = nuevo().map;
    dib();
  },
  gnum: (x) => {
    S.num[S.num[0].ok ? 1 : 0] = { g: x, r: -1, ok: 0 };
    dib();
  },
  rnum: (x) => {
    S.num[S.num[0].ok ? 1 : 0].r = +x;
    dib();
  },
  vnum: () => {
    S.num[S.num[0].ok ? 1 : 0].ok = 1;
    dib();
  },
  renum: (x) => {
    if (+x) S.num[1] = { g: "", r: -1, ok: 0 };
    else S.num = nuevo().num;
    dib();
  },
  est: (x) => {
    S.est = ["Se sostuvo", "No se sostuvo", "No alcanza para saber"][x];
    dib();
  },
  cero: () => {
    S = Object.assign(nuevo(S.pr, S.pv), { cat: S.cat });
    ir(-1);
  },
  seguir: () => {
    const a = S;
    S = nuevo(a.pr, a.pv);
    S.cat = a.cat;
    Object.assign(S, {
      ideas: a.ideas,
      id: a.id,
      como: a.como,
      para: a.para,
      cau: a.cau.map((c) => ({ ...c, m: "Sospecha" })),
      foco: a.foco,
      corte: a.corte,
      per: { ...a.per, r1: "", r2: "", cam: "" },
    });
    S.v = -1;
    dib();
    scrollTo(0, 0);
  },
  copiar: () => {
    const t = [titulo() + ", " + sitio(), ...ficha().map((x) => x[0] + "\n" + (x[1] || "Sin completar"))].join("\n\n");
    navigator.clipboard
      .writeText(t)
      .then(() => ($("avi").textContent = "Copiada. Pegala en un documento o en un mensaje."))
      .catch(() => {
        const r = document.createRange();
        r.selectNodeContents($("hoja"));
        getSelection().removeAllRanges();
        getSelection().addRange(r);
        $("avi").textContent = "No se pudo copiar sola. Quedó seleccionada: copiala con el teclado.";
      });
  },
};
const quita = (i) => {
  S.cau.splice(i, 1);
  S.foco = S.foco === i ? -1 : S.foco > i ? S.foco - 1 : S.foco;
};
const ponDep = (x) => {
  S.dp = x;
  S.num = nuevo().num;
  dib();
};
const pone = (n) => {
  if (S.map[MB.t].ok) return;
  S.map[MB.t] = { n, r: -1, ok: 0 };
  dib();
};
$("app").addEventListener("click", (e) => {
  const b = e.target.closest("[data-a]");
  if (b) return A[b.dataset.a](b.dataset.x);
  const p = e.target.closest("[data-p]");
  if (p) {
    S.pv = p.dataset.p;
    limpia();
    return dib();
  }
  const c = e.target.closest("[data-c]");
  if (c && c.dataset.c !== S.pv) {
    S.cmp = c.dataset.c;
    return dib();
  }
  const q0 = e.target.closest("[data-dp]");
  if (q0) return ponDep(q0.dataset.dp);
  const m = e.target.closest("#mb");
  if (m) {
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.getScreenCTM().inverse()),
      d = (s) => (MB.X(s) - q.x) ** 2 + (MB.Y(s) - q.y) ** 2,
      z = MB.e.filter((s) => !s[4] && !(MB.t && s[3] === S.map[0].n));
    if (z.length) pone(z.reduce((x, y) => (d(y) < d(x) ? y : x))[3]);
  }
});
$("app").addEventListener("input", (e) => {
  const k = e.target.dataset.k;
  if (!k) return;
  if (k === "ah") S.ah = e.target.value;
  else ruta(k, e.target.value);
  guarda();
  const h = $("hoja");
  if (h && k !== "otra") {
    h.innerHTML = hoja(S.v === 6);
  }
  if (k === "tit") $("b-sig").disabled = !S.tit.trim();
});
$("app").addEventListener("change", (e) => {
  const t = e.target,
    v = t.value;
  if (t.id === "pv") {
    S.pv = v;
    limpia();
  } else if (t.id === "dp") {
    S.dp = v;
    S.num = nuevo().num;
  } else if (/^med-/.test(t.id)) {
    if (t.id === "med-que" && v.trim()) S.med.que = v;
  } else if (t.id === "cmp") S.cmp = v;
  else if (t.dataset.d !== undefined) S.cau[t.dataset.d].d = v;
  else if (t.id === "lug") {
    if (v) return pone(v);
  } else if (t.id === "pn") {
    S.per.n = +v;
    S.per.m = Math.min(S.per.m, +v);
    S.per.r1 = S.per.r2 = "";
  } else if (t.id === "pm") S.per.m = +v;
  else if (t.id === "r1") {
    S.per.r1 = v;
    if (v === "") S.per.r2 = "";
  } else if (t.id === "r2") S.per.r2 = v;
  else if (/^ideas-/.test(t.id)) {
    if (!S.ideas[S.id]?.trim()) S.id = -1;
  } else return;
  // el clic que causó este cambio todavía está en camino: se redibuja después
  setTimeout(dib);
});
dib();
