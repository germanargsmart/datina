// El laboratorio de problemas, lo que no se ve: lo que elige y escribe quien lo usa, las cuentas de cada prueba, la ficha, la nota y lo que falta hacer.
// Las pantallas están en pantallas.js, los problemas en temas.js y problemas.json, y los datos (D) los arma scripts/laboratorio_sitio.py.
// Nada de lo que se escribe en un problema sale de la página: queda en la pestaña (sessionStorage) y, solo si la persona lo pide, en su aparato
// (localStorage). Lo único que sale es la lectura de una provincia, cuando la persona la manda (lectura.js).
const $ = (i) => document.getElementById(i),
  esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";"),
  // la primera letra en minúscula, para seguir una oración. Una causa puede empezar con el nombre de un lugar, que no cambia
  mi = (t) => (/^(Clorinda|Chilecito|La Nación|Nación)\b/.test(t) ? t : t[0].toLowerCase() + t.slice(1));
// "a", "b" y "c". Delante del sonido de la i, la y pasa a e
const une = (L) => (L.length < 2 ? L.join("") : `${L.slice(0, -1).join(", ")} ${/^"?h?i(?!e)/i.test(L[L.length - 1]) ? "e" : "y"} ${L[L.length - 1]}`);
const km = (a, b) => {
  const r = Math.PI / 180,
    h = Math.sin(((b[0] - a[0]) * r) / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(((b[1] - a[1]) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};
// ---------------------------------------------------------------- lo que se guarda
// Un campo nuevo va acá, con su valor de arranque, para que siga andando lo que quedó guardado con una versión anterior
const nuevo = (pr = deAca("38")[0], pv = "38") => ({
  v: -1, // la pantalla: -1 es la entrada y de 0 a 6, los pasos
  sb: 0, // Ver tiene dos: 0, mirar, y 1, anotar lo que falta saber
  u: 0, // el último paso que se abrió, para volver a él desde la entrada
  doc: 0,
  pr,
  pv,
  el: 0, // si el problema se trabaja en pv. Sin elegir una provincia, los que tienen un dato por provincia no pasan de Ver
  mia: "", // la provincia que eligió. La entrada la muestra aunque se venga de un problema de otra, y sin elegir, muestra todo el país
  cmp: "",
  dp: "",
  no: [],
  ini: "",
  tit: "",
  dat: "",
  con: -1, // con quién va a hablar: el lugar en voz
  ya: 0, // si ya habló con alguien
  pen: 0,
  voz: [
    { q: "", t: "" },
    { q: "", t: "" },
  ],
  sor: "",
  vis: [], // qué contestó de cada causa: s (pasa acá), n (no pasa) o d (no sabe)
  cau: [],
  otra: "",
  prom: "",
  foco: -1,
  como: "",
  para: "",
  ideas: ["", "", "", ""], // una de cada tipo y la cuarta, la propia
  id: -1,
  afu: "",
  ban: "",
  corte: 0,
  map: [
    { n: "", r: -1, ok: 0 },
    { n: "", r: -1, ok: 0 },
  ],
  num: [
    { g: "", r: -1, ok: 0 },
    { g: "", r: -1, ok: 0 },
  ],
  per: { que: "", n: 5, m: 4, r1: "", cam: "", r2: "" },
  med: { que: "", a: ["", "", "", "", ""], esp: "", cam: "", meta: "", b: ["", "", "", "", ""], modo: "", pa: ["", ""], pb: ["", ""], otra: "" },
  hac: "",
  ped: "",
  qui: "",
  fec: "",
  ah: "",
  est: "",
  fal: "",
  ej: 0,
});
// lo que quedó guardado, también de una versión anterior: cada campo que no tenía toma su valor de arranque
const completa = (s) => {
  if (!s || !TEMAS[s.pr] || !D.P[s.pv]) return null;
  const n = nuevo(s.pr, s.pv),
    o = Object.assign({}, n, s, { med: Object.assign(n.med, s.med), per: Object.assign(n.per, s.per) });
  o.ideas = [0, 1, 2, 3].map((i) => (s.ideas || [])[i] || "");
  if (s.el === undefined) o.el = 1;
  if (!s.vis) o.vis = TEMAS[s.pr].ca.map((c) => (o.cau.some((x) => x.t === c[1]) ? "s" : ""));
  return o;
};
// S es el problema que se está trabajando, OT lo empezado en otros problemas y LOC si la persona pidió guardarlo en su aparato
let S = nuevo(),
  OT = {},
  LOC = 0;
const lee = (donde, k) => {
  try {
    return JSON.parse(donde().getItem(k));
  } catch {
    return null;
  }
};
const pestana = () => sessionStorage,
  aparato = () => localStorage;
// dice si había algo guardado
const carga = () => {
  const guardado = completa(lee(aparato, "lab2")),
    s = completa(lee(pestana, "lab2")),
    o = lee(s ? pestana : aparato, "lab2-otros") || {};
  LOC = guardado ? 1 : 0;
  S = s || guardado || nuevo();
  OT = Object.fromEntries(
    Object.entries(o)
      .map(([k, x]) => [k, completa(x)])
      .filter((x) => x[1]),
  );
  return !!(s || guardado);
};
// sin nada elegido ni empezado no queda nada: así la próxima vez se ve enseguida la entrada que ya viene escrita en la página
const guarda = () => {
  const t = [
      ["lab2", JSON.stringify(S)],
      ["lab2-otros", JSON.stringify(OT)],
    ],
    algo = S.v >= 0 || S.el || !vacio(S) || Object.keys(OT).length;
  try {
    for (const [k, x] of t) algo ? sessionStorage.setItem(k, x) : sessionStorage.removeItem(k);
    if (LOC) for (const [k, x] of t) localStorage.setItem(k, x);
  } catch {}
};
// la provincia elegida en el sitio (en la dirección, o la que recuerda el navegador) es también la de acá, hasta que se elija otra. Acá solo se lee: la del
// sitio se elige en la página de provincia. Si cambió desde la última vez que se miró, cambia también
const adopta = () => {
  const q = new URLSearchParams(location.search).get("prov");
  let p = q;
  try {
    p = q || localStorage.getItem("prov");
  } catch {}
  p = D.P[p] ? p : "";
  const vista = lee(pestana, "lab2-prov") || "";
  try {
    if (p !== vista) sessionStorage.setItem("lab2-prov", JSON.stringify(p));
  } catch {}
  if ((q ? !p : p === vista) || S.mia === p) return;
  if (p) enProvincia(p);
  else enTodas();
};
// pasar a otro problema no borra lo empezado: queda en OT y se retoma donde estaba
const clave = (s) => s.pr + (TEMAS[s.pr].d ? "-" + s.pv : ""),
  vacio = (s) => {
    const n = nuevo(s.pr, s.pv);
    return Object.keys(n).every((k) => /^(v|sb|u|doc|pr|pv|el|mia|cmp|ban|dp|ej)$/.test(k) || JSON.stringify(n[k]) === JSON.stringify(s[k]));
  };
const cambia = (pr, pv) => {
  if (!S.ej && !vacio(S)) OT[clave(S)] = S;
  const n = nuevo(pr, pv),
    k = clave(n);
  S = Object.assign(OT[k] || n, { v: S.v, sb: 0, doc: S.doc, el: S.el, mia: S.mia });
  delete OT[k];
};
// en la entrada, los problemas de una provincia
const enProvincia = (p) => {
  cambia(deAca(p)[0], p);
  S.el = 1;
  S.mia = p;
};
const enTodas = () => {
  S.el = 0;
  S.mia = "";
};
// la entrada es siempre la de la provincia elegida, también al volver de un problema de otra
const enCasa = () => {
  if (S.mia === (S.el ? S.pv : "")) return;
  if (S.mia) enProvincia(S.mia);
  else enTodas();
};
// otra provincia para el mismo problema: se va lo que depende del lugar y queda lo escrito
const mudar = (pv) => {
  const n = nuevo();
  Object.assign(S, { pv, el: 1, mia: pv, dp: "", map: n.map, num: n.num, corte: 0, cmp: S.cmp === pv ? "" : S.cmp });
};
const ruta = (k, v) => {
  const p = k.split("-");
  let o = S;
  while (p.length > 1) o = o[p.shift()];
  if (v !== undefined) o[p[0]] = v;
  return o[p[0]];
};
// ---------------------------------------------------------------- el problema elegido, su dato y cómo se dice
const T = () => TEMAS[S.pr],
  val = (p = S.pv, k = S.pr) => D.V[k]?.[p],
  lugar = () => D.P[S.pv];
const fmt = (x, k = S.pr) => {
  const f = TEMAS[k].f;
  return x === undefined ? "sin dato" : (x < -0.05 ? "−" : "") + (f === "n" ? nf(x) : r1(x)) + (f === "km" ? " km" : f === "%" ? "%" : "");
};
const numero = (v) => (T().f === "n" ? nf(v) : r1(v)),
  frase = (p = S.pv) => (val(p) === undefined ? "" : T().frase(numero(val(p)), val(p), p)),
  fraseDe = (v) => T().frase(numero(v), v, S.pv);
const hayDep = () => T().dep && D.DP[S.pv].some((d) => D.DV[S.pr][d[0]] !== undefined),
  dep = () => (hayDep() && S.dp ? D.DP[S.pv].find((d) => d[0] === S.dp) : null);
const cur = () => (dep() ? D.DV[S.pr][S.dp] : val()),
  sitio = () => (dep() ? `${dep()[1]}, ${lugar()}` : T().lugar || (S.el ? lugar() : ""));
// con un dato por provincia no se pasa de Ver hasta elegirla: todo lo que sigue, las cuentas y la ficha, habla de un lugar
const sinLugar = () => !!T().d && !S.el;
const nombre = (s) => (s.pr === "propio" ? s.tit.trim() || "Mi problema" : TEMAS[s.pr].n),
  titulo = () => nombre(S);
// el PDF con la guía docente y las hojas de un problema (scripts/laboratorio_hojas.mjs), con un nombre que se entienda entre las descargas
const hojas = (k = S.pr) =>
  `hojas/${k === "propio" ? "en-blanco" : TEMAS[k].n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.pdf`;
const PV = Object.keys(D.P).sort((a, b) => D.P[a].localeCompare(D.P[b], "es"));
// los problemas, hasta tres, que en una jurisdicción pesan más que en la mayoría: está entre las seis primeras, contando desde donde es más problema,
// y da peor que el país. Si dos empatan, va antes el que más se aparta del valor del medio
const pesan = (p) =>
  INDICE.flatMap((x) => x[1])
    .filter((k) => val(p, k) !== undefined)
    .map((k) => {
      const s = TEMAS[k].mal ? 1 : -1,
        v = val(p, k) * s,
        L = PV.map((q) => val(q, k) * s).filter((x) => !isNaN(x)),
        medio = (a) => a.sort((x, y) => x - y)[a.length >> 1],
        m = medio([...L]);
      return [k, v > val("00", k) * s ? L.filter((x) => x > v).length : L.length, (v - m) / medio(L.map((x) => Math.abs(x - m)))];
    })
    .filter((x) => x[1] < 6)
    .sort((a, b) => a[1] - b[1] || b[2] - a[2])
    .slice(0, 3)
    .map((x) => x[0]);
const AP = ["Dato", "Testimonio", "Sospecha"],
  DE = ["La escuela", "El municipio", "La provincia", "La Nación", "Una empresa o cooperativa", "No sabemos"],
  TI = ["Construir o poner algo", "Acercar un servicio", "Cambiar una regla"],
  ES = ["Se sostuvo", "No se sostuvo", "No alcanza para saber"];
// ---------------------------------------------------------------- lo que se mide en el lugar
const num = (x) => {
  const v = parseFloat(String(x ?? "").replace(",", "."));
  return v >= 0 ? v : null;
};
const nums = (a) => a.map(num).filter((x) => x !== null),
  prom = (a) => {
    const n = nums(a);
    return n.length ? n.reduce((x, y) => x + y, 0) / n.length : null;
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
const uni = () => (esP() ? "de cada 10" : `${unidad()} en promedio`.trim());
const dice = (k) => {
  const u = unidad();
  if (!esP()) return `${r1(prom(S.med[k]))} ${u ? u + " " : ""}en promedio`;
  const [n, s] = S.med["p" + k].map(num);
  return `${r1(s)} de ${r1(n)}${u ? " " + u : ""}${n === 10 ? "" : `, o ${r1((10 * s) / n)} de cada 10`}`;
};
// si lo que dio la segunda vez llega a lo que se fijó antes
const juicio = () => {
  const b = medido("b"),
    g = num(S.med.meta);
  return b === null || g === null ? null : T().med.mejor === "baja" ? b <= g : b >= g;
};
// ---------------------------------------------------------------- la prueba en el mapa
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
// las pruebas que se ofrecen: el mapa pide escuelas para mirar y los números, una meta posible
const pruebas = () => T().ban.filter((b) => (b !== "mapa" || esc_(S.pv).length > 2) && (b !== "numeros" || metas().length));
// ---------------------------------------------------------------- la prueba con números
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
          { k: "mit", t: "Perder a la mitad del ritmo", n: r * 5, x: `Entre ${une(D.A.monte)} se perdieron, en promedio, ${nf(r)} hectáreas por año.` },
          {
            k: "nada",
            t: "No perder más",
            n: r * 10,
            x: `Entre ${une(D.A.monte)} se perdieron, en promedio, ${nf(r)} hectáreas por año. El ritmo de los últimos años puede ser otro.`,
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
    anios = (b) =>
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
          x: (k === "transito" ? `Hoy son ${nf(D.muer[S.pv])} por año. ` : T().mil ? "" : `Es ${r1(b)} de cada 100 hogares del lugar. `) + anios(b),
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
// ---------------------------------------------------------------- la ficha, lo que falta y la nota
const dia = (f) => f.split("-").reverse().join("/"),
  largo = (f) => new Date(f + "T12:00").toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" }),
  a_ = (x) => (/^el /i.test(x) ? "al " + x.slice(3) : /^(la|las|los|un|una|unos|unas) /i.test(x) ? "a " + mi(x) : "a " + x),
  limpia = (x) => x.replace(/([.?!]"?)\. /g, "$1 ").replace(/\.\.+/g, ".");
// el punto de partida, con su fuente
const partida = () => {
  const t = T();
  if (S.pr === "propio") return S.dat.trim();
  if (!t.d) return t.hecho ? `${t.hecho} ${t.fu}.` : t.q;
  return val() === undefined
    ? ""
    : `${dep() ? `En ${dep()[1]}, ${fraseDe(cur())}. ` : ""}En ${lugar()}, ${frase()}.${S.cmp ? ` En ${D.P[S.cmp]}, ${frase(S.cmp)}.` : ""} ${t.d}, ${t.a}. ${t.fu}.`;
};
// la ficha: cada parte es [título, [renglones]]. Las vacías no se muestran
const ficha = () => {
  const t = T(),
    o = [],
    ad = (h, ...x) => o.push([h, x.filter(Boolean).map(limpia)]),
    p = S.per;
  ad("El problema", partida());
  if (medido("a") !== null) {
    const n = nums(S.med.a).length;
    ad(
      "Lo que medimos",
      `${S.med.que || t.med.que || "Nuestra medición"}: ${dice("a")}${esP() ? "" : `, con ${n} ${n === 1 ? "medición" : "mediciones"}`}.${S.med.esp.trim() ? ` Esperábamos ${S.med.esp.trim()}.` : ""}`,
    );
  }
  ad("Lo que queremos averiguar", ...S.no.map((i) => t.no[i]));
  ad(
    "A quién escuchamos",
    ...S.voz.filter((v) => v.t.trim()).map((v) => `${v.q.trim() || "Una persona"}: "${v.t.trim()}"`),
    S.sor.trim() && "No esperábamos: " + S.sor.trim(),
  );
  ad("Por qué pasa", ...S.cau.map((c) => `${c.t}${c.m ? " (" + c.m.toLowerCase() + ")" : ""}`));
  ad("Lo que acá no pasa", ...t.ca.filter((_, i) => S.vis[i] === "n").map((c) => c[1]));
  ad("Lo que ya se prometió", S.prom.trim());
  ad("La pregunta", S.como.trim() ? `¿Cómo podríamos ${S.como.trim()}${S.para.trim() ? " para " + S.para.trim() : ""}?` : "");
  ad("La idea", S.id >= 0 ? S.ideas[S.id].trim() : "");
  ad("A quién deja afuera", S.afu.trim());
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
  ad("Las pruebas", ...e);
  ad(
    "A quién se lo llevamos",
    S.qui.trim(),
    S.ped.trim() && "Pedimos: " + S.ped.trim(),
    S.hac.trim() && "Hacemos: " + S.hac.trim(),
    S.fec && "Volvemos a preguntar el " + dia(S.fec),
  );
  ad(
    "Qué cambió en nosotros",
    S.ini.trim() && `Creíamos: "${S.ini.trim()}"`,
    S.ah.trim() && `Ahora creemos: "${S.ah.trim()}"`,
    S.est && "Lo que esperábamos: " + S.est.toLowerCase(),
  );
  ad("Lo que queda para quien siga", S.fal.trim());
  return o.filter((x) => x[1].length);
};
// lo que no se puede hacer frente a la pantalla queda como tarea, con nombre y apellido
const tareas = () => {
  const t = T(),
    o = [],
    dudas = t.ca.filter((_, i) => S.vis[i] === "d").map((c) => `"${c[1]}"`);
  if (S.ej) return o;
  if (!S.voz.some((v) => v.t.trim()) && (S.con >= 0 || S.pen))
    o.push(S.con >= 0 ? `Hablar con ${mi(t.voz[S.con])}` : "Hablar con alguien que lo viva o que trabaje en esto");
  if (dudas.length) o.push(`Averiguar si acá pasa esto: ${une(dudas)}`);
  if (S.ban === "medir" && t.med) {
    const que = S.med.que.trim() || t.med.que;
    if (medido("a") === null)
      o.push(`${esP() ? "Preguntar o mirar" : `Contar ${t.med.dia ? "durante cinco lluvias" : "durante cinco días"}`}${que ? ": " + mi(que) : ""}`);
    else if (medido("b") === null)
      o.push(S.med.cam.trim() ? `Cambiar una sola cosa (${mi(S.med.cam.trim())}) y volver a medir` : "Cambiar una sola cosa y volver a medir");
  }
  if (S.ban === "personas" && S.per.r1 === "") o.push(`Probar la idea con ${S.per.n} personas`);
  if (S.qui.trim() && S.ped.trim()) o.push(`Mandarle la nota ${a_(S.qui.trim())}`);
  if (S.fec) o.push(`Volver a preguntar el ${dia(S.fec)}`);
  return o.map((x) => x.replace(/\.$/, ""));
};
// la nota para mandar, escrita con lo que ya se eligió
const nota = () => {
  const t = T(),
    c = S.cau[S.foco],
    donde = sitio() ? ` (${sitio()})` : "",
    idea = S.id >= 0 ? S.ideas[S.id].trim() : "",
    punto = (x) => (/[.?!]$/.test(x) ? x : x + "."),
    sale = { Dato: "Hay un dato que la apoya.", Testimonio: "Nos la contó gente del lugar.", Sospecha: "Todavía es una sospecha nuestra." };
  return [
    S.qui.trim() ? `Para: ${mi(S.qui.trim())}` : "A quien corresponda:",
    S.pr === "propio" ? `Estamos trabajando sobre este problema${donde}: ${punto(titulo())}` : `Estamos trabajando sobre esta pregunta${donde}: ${t.q}`,
    !t.b && partida() && `Partimos de este dato. ${punto(partida())}`,
    medido("a") !== null && `También lo medimos. ${S.med.que || t.med.que || "Lo que contamos"}: ${dice("a")}.`,
    c && `Una de las causas que encontramos: ${punto(mi(c.t))} ${sale[c.m] || ""}`.trim(),
    idea && `Queremos probar una idea chica: ${punto(mi(idea))}`,
    S.hac.trim() && `De nuestra parte, vamos a hacer esto: ${punto(mi(S.hac.trim()))}`,
    S.ped.trim() && `Les pedimos: ${punto(mi(S.ped.trim()))}`,
    S.fec && `Les volvemos a escribir el ${largo(S.fec)}.`,
    "Gracias por leernos.",
  ]
    .filter(Boolean)
    .map(limpia)
    .join("\n\n");
};
// si cada paso ya tiene lo suyo, para marcarlo en la barra
const hecho = (i) =>
  !![
    S.ini.trim() || S.no.length,
    S.pen || S.voz.some((v) => v.t.trim()),
    S.cau.some((c) => c.m) && (S.cau.length > 2 || T().ca.every((_, j) => S.vis[j])),
    S.id >= 0 && S.ideas[S.id].trim(),
    S.map[0].ok || S.num[0].ok || S.per.r1 !== "" || medido("b") !== null,
    S.ped.trim() && S.qui.trim(),
    S.est,
  ][i];
// el ejemplo terminado: los datos son reales, y el curso y lo que averigua, inventados
const EJEMPLO = {
  ej: 1,
  el: 1,
  cmp: "66",
  no: [0, 3],
  ini: "Falta un hospital más cerca.",
  con: 0,
  ya: 1,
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
  ideas: ["Un cartel con los pasos y los teléfonos", "Un turno fijo de la enfermera en la escuela", "Un acuerdo con la salita sobre quién avisa", ""],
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
};
