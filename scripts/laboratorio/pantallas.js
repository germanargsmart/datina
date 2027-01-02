// Las pantallas del laboratorio: la entrada, los siete pasos y las cuatro pruebas, y lo que pasa al tocar. Las cuentas y la ficha están en motor.js.
// Cada pantalla es una función que devuelve su marcado según lo que dice S. dib() lo pone en su lugar y solo cambia la parte que cambió: la foto no se
// vuelve a cargar cada vez que se toca algo. Los valores, los componentes y sus estados: docs/aula/laboratorio/DISENO.md.
// Todo pasa adentro de #lab (lab, en arranque.js): la barra, el pie y el resto de la página son los del sitio. La entrada sin nada elegido ya viene escrita
// en la página (scripts/texto_en_html.mjs la guarda al armar), así que no puede depender del ancho de la pantalla, del día ni del azar.

// los íconos son de Phosphor (phosphoricons.com), con licencia MIT: licencias.txt
const IC = {
  atras: "M228,128a12,12,0,0,1-12,12H69l51.52,51.51a12,12,0,0,1-17,17l-72-72a12,12,0,0,1,0-17l72-72a12,12,0,0,1,17,17L69,116H216A12,12,0,0,1,228,128Z",
  abajo: "M216.49,104.49l-80,80a12,12,0,0,1-17,0l-80-80a12,12,0,0,1,17-17L128,159l71.51-71.52a12,12,0,0,1,17,17Z",
  listo: "M232.49,80.49l-128,128a12,12,0,0,1-17,0l-56-56a12,12,0,1,1,17-17L96,183,215.51,63.51a12,12,0,0,1,17,17Z",
  mover:
    "M240.49,136.49l-32,32a12,12,0,0,1-17-17L203,140H53l11.52,11.51a12,12,0,0,1-17,17l-32-32a12,12,0,0,1,0-17l32-32a12,12,0,1,1,17,17L53,116H203l-11.52-11.51a12,12,0,0,1,17-17l32,32A12,12,0,0,1,240.49,136.49Z",
  cerrar:
    "M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z",
  copiar:
    "M216,28H88A12,12,0,0,0,76,40V76H40A12,12,0,0,0,28,88V216a12,12,0,0,0,12,12H168a12,12,0,0,0,12-12V180h36a12,12,0,0,0,12-12V40A12,12,0,0,0,216,28ZM156,204H52V100H156Zm48-48H180V88a12,12,0,0,0-12-12H100V52H204Z",
  bajar:
    "M228,144v64a12,12,0,0,1-12,12H40a12,12,0,0,1-12-12V144a12,12,0,0,1,24,0v52H204V144a12,12,0,0,1,24,0Zm-108.49,8.49a12,12,0,0,0,17,0l40-40a12,12,0,0,0-17-17L140,115V32a12,12,0,0,0-24,0v83L96.49,95.51a12,12,0,0,0-17,17Z",
  ficha:
    "M84,108A12,12,0,0,1,96,96h64a12,12,0,0,1,0,24H96A12,12,0,0,1,84,108Zm32,28H96a12,12,0,0,0,0,24h20a12,12,0,0,0,0-24ZM228,48V156.69a19.86,19.86,0,0,1-5.86,14.14l-51.31,51.31A19.86,19.86,0,0,1,156.69,228H48a20,20,0,0,1-20-20V48A20,20,0,0,1,48,28H208A20,20,0,0,1,228,48ZM52,204h92V156a12,12,0,0,1,12-12h48V52H52Zm139-36H168v23Z",
  cruz: "M232,108v40a16,16,0,0,1-16,16H164v52a16,16,0,0,1-16,16H108a16,16,0,0,1-16-16V164H40a16,16,0,0,1-16-16V108A16,16,0,0,1,40,92H92V40a16,16,0,0,1,16-16h40a16,16,0,0,1,16,16V92h52A16,16,0,0,1,232,108Z",
};
// ---------------------------------------------------------------- piezas que se repiten
const ic = (n) => `<svg class="ic" viewBox="0 0 256 256" aria-hidden="true"><path d="${IC[n]}"/></svg>`,
  bt = (a, x, t, c = "", mas = "") => `<button type="button" id="b-${a}-${x}" data-a="${a}" data-x="${x}" class="${c}"${mas}>${t}</button>`,
  pulsado = (si) => ` aria-pressed="${!!si}"`,
  // lo de afuera se abre aparte, y lo de Datina, acá: con volver se sigue donde se estaba
  enlace = (u, t) => `<a href="${esc(u)}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ""}>${t}</a>`,
  // las fotos y los relieves, con la huella de todos: el navegador las guarda un año y una corregida llega igual
  img = (n) => `img/laboratorio/${n}.webp?v=${D.iv}`,
  May = (t) => t && t[0].toUpperCase() + t.slice(1);
const sel = (id, ops, v, vac = "", mas = "") =>
  `<span class="sel"><select id="${id}" autocomplete="off"${mas}>${vac ? `<option value="">${vac}</option>` : ""}${ops.map(([a, b]) => `<option value="${esc(a)}"${a === v ? " selected" : ""}>${esc(b)}</option>`).join("")}</select>${ic("abajo")}</span>`;
// un campo: la etiqueta arriba, la ayuda entre la etiqueta y el campo, y nunca un ejemplo adentro que desaparece al escribir
const campo = (k, et, v, { ay = "", l = 0, m = "", n = l ? 120 : 500, au = "off" } = {}) =>
  `<div class="campo"><label for="${k}">${et}</label>${ay ? `<p class="ay" id="ay-${k}">${ay}</p>` : ""}${
    l
      ? `<input id="${k}" data-k="${k}" maxlength="${n}" value="${esc(v)}"${m ? ` inputmode="${m}"` : ""}${ay ? ` aria-describedby="ay-${k}"` : ""} autocomplete="${au}">`
      : `<textarea id="${k}" data-k="${k}" maxlength="${n}" rows="3"${ay ? ` aria-describedby="ay-${k}"` : ""}>${esc(v)}</textarea>`
  }</div>`;
// lo que se abre y se cierra recuerda cómo quedó
const AB = new Set();
const det = (k, t, x, c = "") => `<details id="d-${k}" class="${c}"${AB.has(k) ? " open" : ""}><summary>${t}${ic("abajo")}</summary><div>${x}</div></details>`;
// una pregunta: sin contestar muestra las respuestas, y contestada queda en un renglón con "Cambiar"
let ED = "";
const preg = (k, t, r, x, ay = "") =>
  r && ED !== k
    ? `<section class="preg lista"><h2 id="q-${k}" tabindex="-1">${t}</h2><p class="resp">${r}</p>${bt("ed", k, "Cambiar", "texto", ` aria-label="Cambiar: ${esc(t)}"`)}</section>`
    : `<section class="preg"><h2 id="q-${k}" tabindex="-1">${t}</h2>${ay ? `<p class="ay">${ay}</p>` : ""}${x}</section>`;
const opciones = (a, L, e, c = "") => `<div class="ops ${c}">${L.map((x, i) => (x ? bt(a, i, x, "op", pulsado(e === i)) : "")).join("")}</div>`;
const fuente = (x, u) => `<p class="fuente">Fuente: ${enlace(u, esc(x))}</p>`;
// la guía docente y las hojas en papel, que arma scripts/laboratorio_hojas.mjs. Es un enlace común que se abre aparte: lo que se estaba haciendo queda como
// está, y anda también en los navegadores de adentro de otras aplicaciones, que no dejan bajar un archivo hecho en la página
const papel = (k, t, c) => `<a class="${c}" href="${hojas(k)}" target="_blank">${ic("bajar")}<span>${t}<span class="sr">, ${/PDF/.test(t) ? "" : "PDF que "}se abre aparte</span></span></a>`,
  BAJAR = "Bajar las hojas en PDF";
// el dato, con su cifra marcada como con resaltador
const marca = (t, c) => esc(t).replace(esc(c), `<mark>${esc(c)}</mark>`),
  marcada = (p = S.pv, v = val(p)) => (v === undefined ? "" : T().frase(`<mark>${numero(v)}</mark>`, v, p));
// ---------------------------------------------------------------- las imágenes: la foto del lugar, el mapa con el dato y el relieve
// una foto de satélite de un lugar. En 11 son dos fechas del mismo lugar, que se comparan corriendo una línea
const foto = (q = S.pr, donde = sitio(), id = "corre") => {
  const f = D.F[q],
    par = f.antes || f.otra,
    [i, d] = f.antes
      ? [
          ["-2", f.antes],
          ["", f.dia],
        ]
      : [
          ["", f.dia],
          ["-2", f.otra],
        ],
    k = [1, 2, 5, 10].filter((x) => x <= f.km * 0.4).pop(),
    im = (s, alt) => `<img src="${img(q + s)}" width="1000" height="1000" alt="${alt}" decoding="async">`;
  return `<figure${par ? ' class="par" style="--x:50"' : ""}><div class="cuad">${im(i[0], `Foto de satélite. ${esc(donde)}`)}${
    par
      ? `${im(d[0], "")}<i>${ic("mover")}</i><input type="range" id="${id}" min="0" max="100" value="50" data-r="${q}" aria-label="Comparar las dos fechas" aria-valuetext="${mitad(50, i[1], d[1])}">`
      : ""
  }</div>${par ? `<p class="fechas"><b>${largo(i[1])}</b><b>${largo(d[1])}</b></p>` : ""}<figcaption><span class="esc" style="--k:${((100 * k) / f.km).toFixed(2)}%">${k} km</span><p>${esc(f.pie)}</p><p class="cred">Satélite Sentinel-2${par ? "" : `, ${largo(f.dia)}`}. Contiene datos modificados de Copernicus Sentinel (${[...new Set([i[1], d[1]].filter(Boolean).map((x) => x.slice(0, 4)))].join(" y ")}).</p></figcaption></figure>`;
};
const mitad = (v, a, b) => (v < 2 ? `Solo ${largo(b)}` : v > 98 ? `Solo ${largo(a)}` : `${v}% de ${largo(a)} y el resto de ${largo(b)}`);
// de grados a la imagen de cada recorte (marcos.json)
const marco = (p, K = 1) => {
  const [o, s, e, n, w, h] = D.M[p];
  return { W: w * K, H: h * K, X: (z) => ((z[1] - o) / (e - o)) * w * K, Y: (z) => ((n - z[0]) / (n - s)) * h * K, km: (h * K) / ((n - s) * 111.195) };
};
const trazo = (p, m) => D.G[p].map((r) => "M" + r.map((z) => m.X(z).toFixed(1) + " " + m.Y(z).toFixed(1)).join("L") + "Z").join("");
const recorte = (p, adentro, et) => {
  const m = marco(p);
  return `<div class="mapa" style="--ra:${(m.W / m.H).toFixed(4)}"><img src="${img(p === "00" ? "pais" : "r" + p)}" width="${m.W}" height="${m.H}" alt="" decoding="async"><svg viewBox="0 0 ${m.W} ${m.H}" style="--w:${m.W}" role="img" aria-label="${esc(et)}">${adentro(m)}</svg></div>`;
};
const EOX = `<p class="cred">Mapa: ${enlace("https://cloudless.eox.at", "EOxCloudless")}, de EOX IT Services GmbH. Contiene datos modificados de Copernicus Sentinel 2016 y 2017.</p>`;
// el país pintado con el dato del problema: cuanto más oscuro, más problema. Sirve también para elegir la provincia
const pintado = () => {
  const m = marco("00"),
    v = D.V[S.pr],
    L = Object.keys(D.P).filter((p) => v[p] !== undefined),
    x = L.map((p) => v[p]).sort((a, b) => a - b),
    a = x[0],
    b = x[x.length - 2], // el más alto queda afuera de la escala: suele ser CABA, que no se parece al resto
    de = (z) => {
      const t = Math.max(0, Math.min(1, (z - a) / (b - a)));
      return Math.round(100 * (T().mal ? t : 1 - t));
    },
    tope = fmt(b) + " o más",
    o = T().mal ? [fmt(a), tope] : [tope, fmt(a)];
  return `<div class="dato"><div class="mapa" style="--ra:${(m.W / m.H).toFixed(4)}"><svg viewBox="-6 -6 ${m.W + 12} ${m.H + 12}" role="img" aria-label="Mapa de las 24 jurisdicciones pintado con este dato. Los mismos valores están en la tabla">${Object.keys(
    D.G,
  )
    .sort((p, q) => (S.el && p === S.pv) - (S.el && q === S.pv))
    .map(
      (p) =>
        `<path data-p="${p}" class="${S.el && p === S.pv ? "yo" : ""}" d="${trazo(p, m)}"${v[p] === undefined ? ' fill="none"' : ` style="--p:${de(v[p])}%"`}><title>${esc(D.P[p])}, ${fmt(v[p])}</title></path>`,
    )
    .join("")}</svg></div><p class="leyenda"><span>${o[0]}</span><i></i><span>${o[1]}</span></p></div>`;
};
// la imagen de cada problema, grande en Ver y chica en la ficha
const imagen = () => {
  const t = T();
  if (t.nat) return foto();
  if (t.d) return pintado();
  if (t.cifra) return `<div class="agua cifra" style="--n:${t.cifra.length}"><p>${esc(t.cifra)}</p></div>`;
  if (S.pr === "propio") return `<div class="agua libre">${recorte(S.el ? S.pv : "00", () => "", `Relieve de ${S.el ? lugar() : "la Argentina"}`)}${EOX}</div>`;
  return `<div class="agua lema"><p>${esc(t.med.que)}</p><small>Es lo que te proponemos contar. También podés elegir otra cosa.</small></div>`;
};
const estampa = () => {
  const t = T();
  if (t.nat) return `<img class="tira-foto" src="${img(S.pr)}" width="1000" height="1000" alt="" decoding="async">`;
  if (t.d)
    return `<div class="agua relieve">${S.pr === "hospital" && S.map[0].ok && S.v !== 4 ? dibujo(S.map[1].ok ? 1 : 0, 340, 250) : recorte(S.pv, () => "", `Relieve de ${lugar()}`)}${EOX}</div>`;
  return t.cifra ? `<div class="agua cifra chica" style="--n:${t.cifra.length}"><p>${esc(t.cifra)}</p></div>` : "";
};
// ---------------------------------------------------------------- la entrada
// los que se ven primero, distintos entre sí. El botón los muestra todos, de norte a sur
const MUESTRA = ["p38a", "p14b", "p66a", "p26b", "p30b", "p50a", "p02b", "p94a", "p54a", "p62b", "p58b", "p34b"];
const CUANTOS = D.NV.length;
let TODOS = 0, // si se ven todos los lugares
  YE = 0; // la altura de la entrada al salir, para volver ahí
// g es una de las dos de la provincia, con su pregunta, y i, el lugar que ocupa en la pared: la primera va más grande
const tarjeta = (k, g, i = 1) => {
  const t = TEMAS[k],
    gr = g || !i || i === 11;
  return bt(
    "tema",
    k,
    `<img src="${img(k + "-c")}"${gr ? ` srcset="${img(k + "-c")} 360w, ${img(k)} 1000w" sizes="(max-width:599px) 100vw, 480px"` : ""}${g || !i ? "" : ' loading="lazy"'} width="360" height="360" alt="" decoding="async"><b>${esc(t.n)}</b><span>${esc(g ? t.q : D.P[t.p])}</span>${g ? `<small>${esc(t.lugar)}</small>` : ""}`,
    "lugar",
  );
};
const muro = () => {
  const L = TODOS ? D.NV.map((t) => t.id).sort((a, b) => D.F[b].lat - D.F[a].lat) : MUESTRA;
  return `<section class="muro${TODOS ? " todo" : ""}"><h2 id="q-muro" tabindex="-1">${TODOS ? `Los ${CUANTOS} lugares, de norte a sur` : `Algunos de los ${CUANTOS} lugares`}</h2><div>${L.map((k, i) => tarjeta(k, 0, TODOS || i)).join("")}</div>${TODOS ? "" : bt("todos", 1, `Ver los ${CUANTOS} lugares`, "borde")}</section>`;
};
// los que no son de un lugar, por tema. Están todos a la vista, sin pestañas ni cifras: así nadie tiene que adivinar en qué cajón está el suyo. Con la
// provincia elegida, los que más pesan ahí van con resaltador. Cada tema tiene su dirección (laboratorio#la-casa), que usa el menú de la barra
const ANCLA = (n) => n.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ /g, "-");
const indice = () => {
  const P = S.el ? pesan(S.pv) : [],
    uno = (k) => {
      const t = TEMAS[k];
      if (S.el && t.d && val(S.pv, k) === undefined) return `<p class="sin">${esc(t.n)}<small>Sin dato de ${esc(lugar())}</small></p>`;
      return bt("tema", k, P.includes(k) ? `<mark>${esc(t.n)}</mark><span class="sr">, resaltado</span>` : esc(t.n));
    };
  return `<section class="temas"><h2 id="q-temas" tabindex="-1">O empezá por un tema</h2><p>${
    P.length
      ? `Resaltamos ${["", "uno", "dos", "tres"][P.length]} que en ${esc(lugar())} pesa${P.length > 1 ? "n" : ""} más que en la mayoría de las provincias.`
      : "Con tu provincia elegida, resaltamos los que más pesan ahí."
  }</p><div>${INDICE.map(([n, L]) => `<div><h3 id="${ANCLA(n)}" tabindex="-1">${n}</h3><ul>${L.map((k) => `<li>${uno(k)}</li>`).join("")}</ul></div>`).join("")}</div></section>`;
};
const mini = (k) => (TEMAS[k].nat ? `<img src="${img(k + "-c")}" width="360" height="360" alt="" decoding="async">` : "");
const empezados = () => {
  const L = [...(S.ej || vacio(S) ? [] : [S]), ...Object.values(OT)];
  return L.length
    ? `<section class="sigue"><h2>Lo que empezaste</h2><div>${L.map((s) => bt("sigue", clave(s), `${mini(s.pr)}<span><b>${esc(nombre(s))}</b><small>${TEMAS[s.pr].d ? esc(D.P[s.pv]) + ". " : ""}Ibas por ${PASOS[s.u][0]}</small></span>`)).join("")}</div></section>`
    : "";
};
const entrada = () => {
  const p = S.el ? S.pv : "00",
    L = S.el ? deAca(S.pv) : [],
    K = S.el ? L : Object.keys(D.F);
  return `<div id="ent"><div id="cab" class="agua"><h1 id="h1" tabindex="-1">¿Qué problema${S.el ? ` de ${esc(lugar())}` : ""} querés trabajar?</h1><p class="bajada">${
    S.el
      ? "Los buscamos desde lejos, en documentos. Si en tu lugar importa otro, empezá por ese."
      : "Elegí un lugar o un tema. Averiguás por qué pasa, probás una idea y dejás una ficha para quien siga."
  }</p></div><div id="donde" class="agua"><label for="pv">Tu provincia</label>${sel(
    "pv",
    PV.map((q) => [q, D.P[q]]),
    S.el ? S.pv : "",
    "Todo el país",
  )}${S.el ? "" : `<p>${bt("temas", 1, "Empezar por un tema", "texto")}${bt("ejemplo", 1, "Ver un ejemplo terminado", "texto")}</p>`}</div><div id="atlas" class="agua">${recorte(
    p,
    (m) =>
      (S.el
        ? ""
        : Object.keys(D.G)
            .map((q) => `<path data-p="${q}" d="${trazo(q, m)}"><title>${esc(D.P[q])}</title></path>`)
            .join("")) +
      K.map(
        (k) => `<circle data-k="${k}" cx="${m.X([D.F[k].lat, D.F[k].lon]).toFixed(1)}" cy="${m.Y([D.F[k].lat, D.F[k].lon]).toFixed(1)}" r="${(m.W * 0.0175).toFixed(1)}"/>`,
      ).join(""),
    S.el ? `Relieve de ${lugar()}, con sus dos lugares marcados` : `Relieve de la Argentina, con los ${CUANTOS} lugares marcados`,
  )}</div><div id="cred" class="agua">${EOX}</div><div id="resto">${empezados()}${
    S.el
      ? `<section class="dos">${L.map((k) => tarjeta(k, 1)).join("")}<p class="fuente">¿Vivís en ${esc(lugar())} y algo no es así? ${avisanos(S.pv, "Avisanos")}.</p></section>`
      : muro()
  }${indice()}<section class="mio"><div><h2>¿No está el tuyo?</h2><p>Si ya sabés qué te preocupa, empezá por ahí. El recorrido es el mismo.</p>${bt("tema", "propio", "Escribir mi problema", "borde")}</div><div><h2>¿Lo vas a usar en clase?</h2><p>Abrí un problema y bajá su guía docente y siete hojas para cada equipo. Si el problema lo elige el curso, usá las hojas en blanco.</p>${papel("propio", "Bajar las hojas en blanco", "borde")}</div></section></div>${final()}</div>`;
};
// lo que conviene saber: qué pasa con lo escrito, la guía, de dónde salen los problemas y de quién son las fotos
const DE_FOTOS = Object.values(D.F).flatMap((f) => [f.dia, f.antes, f.otra].filter(Boolean).map((x) => +x.slice(0, 4)));
const final = () =>
  `<div id="fin"><p>Sin registrarse. Lo que escribís en un problema queda en esta pestaña y no se envía a ningún lado.${LOC ? " También quedó guardado en este aparato, porque lo pediste." : ""}</p>${
    vacio(S) && !Object.keys(OT).length && !Object.keys(LC).length ? "" : `<p>${bt("borra", BO ? 2 : 1, BO ? "Sí, borrar todo" : "Borrar todo lo que escribí", "texto")}</p>`
  }${S.el ? "" : `<p>Los problemas de cada lugar los buscamos desde lejos, en documentos. Si vivís ahí y algo no es así, o falta uno más importante, ${avisanos("", "avisanos")}.</p>`}<p>Las fotos de los lugares contienen datos modificados de Copernicus Sentinel, de ${Math.min(...DE_FOTOS)} a ${Math.max(...DE_FOTOS)}. Íconos de Phosphor. ${enlace("img/laboratorio/licencias.txt", "Licencias")}</p></div>`;
let BO = 0;
// ---------------------------------------------------------------- Ver
// los lugares ordenados de menor a mayor, en una línea: el propio arriba, el país y el que se compara abajo
const tira = (L, at, yo, et) => {
  const v = L.map((x) => x[2]),
    a = Math.min(...v),
    b = Math.max(...v),
    X = (z) => (b > a ? ((z - a) / (b - a)) * 100 : 50).toFixed(2),
    de = (id) => L.find((x) => x[0] === id),
    rot = (x, c) => (x ? `<span class="${c}" style="--x:${X(x[2])}">${esc(x[1])}, ${fmt(x[2])}</span>` : ""),
    pa = at === "c" ? ["00", "El país", val("00")] : null,
    ot = at === "c" && S.cmp ? de(S.cmp) : null;
  return `<div class="tira" role="img" aria-label="${esc(et)}">${rot(de(yo), "yo")}<div>${pa ? `<u style="--x:${X(Math.max(a, Math.min(b, pa[2])))}"></u>` : ""}${L.map(([id, n, z]) => `<i data-${at}="${id}"${id === yo ? ' class="yo"' : ot && id === S.cmp ? ' class="ot"' : ""} style="--x:${X(z)}" title="${esc(n)}, ${fmt(z)}"></i>`).join("")}</div>${pa ? rot(["", pa[1], Math.max(a, Math.min(b, pa[2]))], "pa").replace(/, [^,<]*</, `, ${fmt(pa[2])}<`) : ""}${ot ? rot(ot, "ot") : ""}</div>`;
};
// el departamento: en los problemas que lo tienen, de ahí en adelante se trabaja con ese lugar
const cerca = () => {
  if (!hayDep()) return "";
  const L = D.DP[S.pv].filter((d) => D.DV[S.pr][d[0]] !== undefined).map((d) => [d[0], d[1], D.DV[S.pr][d[0]]]),
    y = dep();
  return `<div class="campo"><label for="dp">Más cerca: tu ${S.pv === "02" ? "comuna" : S.pv === "06" ? "partido" : "departamento"}</label>${sel("dp", L, S.dp, S.pv === "02" ? "Toda CABA" : "Toda la provincia")}</div>${y ? `${tira(L, "dp", S.dp, `${L.length} lugares de ${lugar()}, de menor a mayor. ${y[1]}: ${fmt(cur())}`)}<p class="aviso">En ${esc(y[1])}, ${fraseDe(cur())}. De acá en adelante trabajás con este lugar.</p>` : ""}`;
};
const conDato = () => {
  const t = T(),
    L = PV.filter((p) => val(p) !== undefined),
    todas = PV.filter((p) => val(p) !== undefined || p === S.pv).map((p) => [p, D.P[p]]);
  if (!S.el)
    return `<p class="dato-g">En el país, ${marcada("00")}.</p><div class="campo"><label for="pv">¿Y en tu provincia?</label><p class="ay" id="ay-pv">Para seguir, elegila de la lista o tocala en el mapa.</p>${sel(
      "pv",
      L.map((p) => [p, D.P[p]]),
      "",
      "Elegir",
      ' aria-describedby="ay-pv"',
    )}</div>`;
  return `<p class="dato-g">${val() === undefined ? `No hay dato de ${esc(lugar())} para este problema. Elegí otra provincia.` : `En ${esc(lugar())}, ${marcada()}.`}</p>${tira(
    L.map((p) => [p, D.P[p], val(p)]),
    "c",
    S.pv,
    `Las jurisdicciones de menor a mayor. ${lugar()}: ${fmt(val())}. El país: ${fmt(val("00"))}`,
  )}<div class="juntos"><div class="campo"><label for="pv">Provincia</label>${sel("pv", todas, S.pv)}</div><div class="campo"><label for="cmp">Comparar con</label>${sel(
    "cmp",
    L.filter((p) => p !== S.pv).map((p) => [p, D.P[p]]),
    S.cmp,
    "Elegir",
  )}</div></div>${S.cmp ? `<p class="aviso">En ${esc(D.P[S.cmp])}, ${frase(S.cmp)}. ¿En qué se parecen los dos lugares, y en qué no?</p>` : ""}${cerca()}${
    S.pr === "vacian" && D.mas[S.pv].length
      ? `<p>Los que más perdieron en ${esc(lugar())}: ${D.mas[S.pv].map((m) => `${esc(m[0])} (${r1(m[1])}% menos)`).join(", ")}.</p>`
      : ""
  }<p class="fuente">${esc(t.d)}, ${t.a}. Fuente: ${esc(t.fu)}. ${enlace(t.fi, "Ver la ficha en Datina")}</p>${det(
    "tabla",
    `Ver las ${L.length} en una tabla`,
    `<table><thead><tr><th scope="col">Jurisdicción</th><th scope="col">Valor</th></tr></thead><tbody>${[...L]
      .sort((a, b) => val(b) - val(a))
      .map((p) => `<tr><td>${esc(D.P[p])}</td><td>${fmt(val(p))}</td></tr>`)
      .join("")}</tbody></table>`,
  )}`;
};
// los propios de un lugar se buscaron desde lejos: quien vive ahí puede corregirlos, en la lectura de su provincia. Es un enlace de verdad, que también se
// puede copiar o abrir aparte
const avisanos = (p, t) => `<a href="${dirLectura(p)}" data-a="leer" data-x="${p}">${t}</a>`;
const avisar = () => `<p class="fuente">Lo buscamos desde lejos, en documentos. ¿En tu lugar no es así? ${avisanos(T().p, "Avisanos")}.</p>`;
const enPapel = () => `<div class="papel">${papel(S.pr, BAJAR, "borde")}<p class="ay">8 carillas para imprimir: la guía docente y siete hojas para cada equipo.</p></div>`;
const Ver = () => (S.sb ? pensar() : mirar() + enPapel());
const mirar = () => {
  const t = T();
  return S.pr === "propio"
    ? campo("tit", "Ponele un nombre corto", S.tit, { l: 1, n: 60, ay: "Por ejemplo, el patio se inunda." }) +
        campo("dat", "¿Qué muestra que pasa?", S.dat, { ay: "Cuántas veces, a cuántas personas, desde cuándo. Si no hay un dato, contalo." })
    : t.d
      ? conDato()
      : t.hecho
        ? `<p class="dato-g">${marca(t.hecho, t.cifra)}</p>${fuente(t.fu, t.url)}${t.nat ? avisar() : ""}${t.tam ? det("tam", "¿Pasa en otros lugares?", `<p>${esc(t.tam)}</p><p class="ay">Esta comparación es nuestra y no tiene una fuente detrás.</p>`) : ""}`
        : `<p class="dato-g">Nadie midió esto todavía. El primer número lo vas a hacer vos.</p>`;
};
// lo que falta saber y la primera idea, antes de salir a averiguar
const pensar = () =>
  `<section class="preg"><div class="marcas" role="group" aria-labelledby="h1">${T()
    .no.map(
      (x, i) => `<label><input type="checkbox" id="b-no-${i}" data-a="no" data-x="${i}"${S.no.includes(i) ? " checked" : ""}><span>${esc(x)}</span></label>`,
    )
    .join(
      "",
    )}</div></section><section class="preg">${campo("ini", "¿Por qué creés que pasa?", S.ini, { ay: "Tu primera idea, como te salga. Al final la vas a volver a leer." })}</section>`;
// ---------------------------------------------------------------- Escuchar
const suyas = () => {
  const t = T(),
    i = S.con;
  return t.nat && i >= 0 ? [t.pre[i], ...t.pre.filter((_, j) => j !== i)] : t.pre;
};
const Escuchar = () => {
  const t = T(),
    hay = S.voz.some((v) => v.t.trim() || v.q.trim()),
    dos = S.voz[1].t || S.voz[1].q || AB.has("otra-voz");
  return `${preg("con", "¿Con quién vas a hablar?", S.con >= 0 ? esc(t.voz[S.con]) : "", opciones("con", t.voz.map(esc), S.con, "gente"))}<section class="preg"><h2 id="q-pre" tabindex="-1">Qué preguntar</h2><ul class="charla">${suyas()
    .map((x) => `<li>${esc(x)}</li>`)
    .join(
      "",
    )}${S.no.length ? `<li class="mias">Y lo que querías averiguar:${S.no.map((i) => `<span>${esc(t.no[i])}</span>`).join("")}</li>` : ""}</ul><p class="ay">No anotes nombres ni preguntes por la salud o los problemas de nadie. ${esc(t.cui || "Si sos menor, acordá la charla con un adulto.")}</p>${bt("copre", 1, ic("copiar") + "Copiar las preguntas", "borde")}</section>${preg(
    "ya",
    "¿Ya hablaste con alguien?",
    S.pen ? "Todavía no. Quedó como tarea en tu ficha." : S.ya || hay ? "Sí" : "",
    `<div class="ops par">${bt("ya", 1, "Sí, y quiero anotarlo", "op", pulsado(S.ya))}${bt("pen", 1, "Todavía no", "op", pulsado(S.pen))}</div>`,
  )}${
    !S.pen && (S.ya || hay)
      ? `<section class="preg voces">${[0, ...(dos ? [1] : [])]
          .map(
            (i) =>
              `<div>${campo(`voz-${i}-q`, i ? "Otra persona" : "¿Quién es?", S.voz[i].q, { l: 1, ay: i ? "" : "Su relación con el tema, sin el nombre." })}${campo(`voz-${i}-t`, "¿Qué te contó?", S.voz[i].t, { ay: i ? "" : "Con sus palabras." })}</div>`,
          )
          .join("")}${dos ? "" : bt("otravoz", 1, "Sumar otra persona", "texto")}${campo("sor", "¿Qué no esperabas escuchar?", S.sor)}</section>`
      : ""
  }`;
};
// ---------------------------------------------------------------- Desarmar: las causas pasan de a una, como cartas
// la que toca: la primera sin contestar, o la que dijo que pasa y todavía no dijo cómo lo sabe
const carta = () => T().ca.findIndex(([, t], i) => !S.vis[i] || (S.vis[i] === "s" && S.cau.some((c) => c.t === t && !c.m)));
const SABE = ["Hay un dato", "Me lo contaron", "Lo sospecho"];
const Desarmar = () => {
  const t = T(),
    i = carta(),
    quedan = t.ca.filter((_, j) => !S.vis[j]).length,
    dice2 = i >= 0 && S.vis[i] === "s",
    sin = S.cau.findIndex((c) => !c.m && !t.ca.some((x) => x[1] === c.t));
  return `${
    i >= 0
      ? `<section class="mazo" data-q="${quedan + (dice2 ? 1 : 0)}" aria-labelledby="q-carta"><p class="grupo"><span>${GR[t.ca[i][0]]}</span><span>${dice2 ? "Pasa acá" : quedan === 1 ? "Queda una" : `Quedan ${quedan}`}</span></p><h2 id="q-carta" tabindex="-1">${esc(t.ca[i][1])}</h2>${
          dice2
            ? `<p class="como">¿Cómo lo sabés?</p><div class="tres">${SABE.map((x, j) => bt("sabe", j, x, "borde")).join("")}</div>`
            : `<p class="como">¿Pasa en tu lugar?</p><div class="tres">${bt("pasa", "s", "Sí, pasa", "borde")}${bt("pasa", "n", "No pasa", "borde")}${bt("pasa", "d", "No sé", "borde")}</div>`
        }${i || dice2 ? bt("vuelve", 1, "Volver a la anterior", "texto") : ""}</section>`
      : `<section class="mazo fin"><h2 id="q-carta" tabindex="-1">${S.cau.length ? `${S.cau.length === 1 ? "Una causa pasa" : `${S.cau.length} causas pasan`} en tu lugar` : "Ninguna de estas causas pasa en tu lugar"}</h2><p>${S.cau.length ? "En el paso que sigue elegís por cuál empezar." : "Escribí abajo la que sí pasa."}</p>${bt("vuelve", 1, "Volver a la anterior", "texto")}</section>`
  }${
    S.cau.length
      ? `<section class="preg"><h2 id="q-cau" tabindex="-1">Por qué pasa, hasta ahora</h2><ul class="causas">${S.cau.map((c, j) => `<li><p>${esc(c.t)}${c.m ? `<small>${SABE[AP.indexOf(c.m)]}</small>` : ""}</p>${bt("saca", j, ic("cerrar"), "redondo", ` aria-label="Sacar: ${esc(c.t)}"`)}${j === sin ? `<div class="tres">${SABE.map((x, h) => bt("marca", j + "-" + h, x, "borde")).join("")}</div>` : ""}</li>`).join("")}</ul></section>`
      : ""
  }<section class="preg"><div class="suma">${campo("otra", "Otra causa, la tuya", S.otra, { l: 1, n: 90 })}${bt("suma", 1, "Agregar", "borde")}</div></section>${det(
    "prom",
    "¿Alguien prometió arreglarlo?",
    campo("prom", "Un anuncio, una ordenanza o una obra", S.prom, {
      ay: "Con su fecha y en qué quedó. Buscá en noticias, actas o en la página del municipio.",
    }),
  )}<p class="ay">Las causas las escribimos nosotros para empezar. Nadie las comprobó en tu lugar.</p>`;
};
// ---------------------------------------------------------------- Elegir
const Elegir = () => {
  const t = T(),
    c = S.cau[S.foco],
    L = S.cau.length ? S.cau.map((x) => `${esc(x.t)}${x.m ? `<small>${SABE[AP.indexOf(x.m)]}</small>` : ""}`) : t.ca.map((x) => esc(x[1])),
    id = S.id >= 0 ? S.ideas[S.id] : "";
  return `${preg(
    "foco",
    "¿Con qué causa empezás?",
    c ? esc(c.t) : "",
    opciones(S.cau.length ? "foco" : "toma", L, S.foco),
    S.cau.length ? "Alcanza con una en la que puedas hacer algo, aunque sea chico." : "En el paso anterior no marcaste ninguna. Podés elegir una de acá.",
  )}${
    c
      ? preg("dec", "¿Quién puede cambiar eso?", esc(c.d), opciones("dec", DE, DE.indexOf(c.d), "par")) +
        (/provincia|Nación/.test(c.d) ? `<p class="aviso">Lo decide ${mi(c.d)}. Igual podés documentarlo, preguntar y pedir.</p>` : "") +
        det(
          "como",
          "Convertirla en una pregunta",
          campo("como", "¿Cómo podríamos…", S.como, { l: 1, ay: "Por ejemplo, lograr que cualquiera sepa qué hacer." }) +
            campo("para", "¿Para quién?", S.para, { l: 1, ay: "Por ejemplo, quienes están en la escuela a la tarde." }),
        ) +
        `<section class="preg"><h2 id="q-id" tabindex="-1">¿Qué probarías?</h2><p class="ay">Una idea chica, que se pueda probar en una semana. Tocá una para cambiarla, o escribí la tuya.</p><div class="ops ideas">${[
          0, 1, 2,
        ]
          .map((i) => bt("id", i, `${esc(S.ideas[i].trim() || t.id[i])}<small>${TI[i]}</small>`, "op", pulsado(S.id === i)))
          .join("")}${bt("id", 3, `${esc(S.ideas[3].trim() || "Otra, la mía")}`, "op", pulsado(S.id === 3))}</div>${
          S.id >= 0 ? campo("ideas-" + S.id, S.id === 3 ? "Tu idea" : "Escribila con tus palabras", id, { n: 200 }) : ""
        }</section>${
          S.id >= 0 && id.trim()
            ? `<section class="preg">${campo("afu", "¿A quién deja afuera?", S.afu, { l: 1, ay: "Toda idea deja a alguien afuera. Por ejemplo, quienes viven lejos o todavía no leen." })}</section>`
            : ""
        }`
      : ""
  }`;
};
// ---------------------------------------------------------------- Probar
const PR = {
  mapa: ["En el mapa", "Poné un hospital más y mirá qué escuelas quedan más cerca"],
  numeros: ["Con números", "Elegí una meta y mirá de qué tamaño es el problema"],
  medir: ["Antes y después", "Medí, cambiá una sola cosa y volvé a medir"],
  personas: ["Con personas", "Mostrá tu idea en chico a gente de verdad"],
};
const Probar = () => {
  const o = pruebas(),
    id = S.id >= 0 && S.ideas[S.id].trim();
  return `${id ? `<p class="idea">Tu idea: <b>${esc(id)}</b></p>` : ""}${
    o.length > 1
      ? preg(
          "ban",
          "¿Cómo lo vas a probar?",
          S.ban ? PR[S.ban][0] : "",
          `<div class="ops">${o.map((b) => bt("ban", b, `${PR[b][0]}<small>${PR[b][1]}</small>`, "op", pulsado(S.ban === b))).join("")}</div>`,
        )
      : ""
  }${S.ban ? BAN[S.ban]() : ""}${/mapa|numeros/.test(S.ban) ? `<p class="ay">Es una simulación: ayuda a pensar y no prueba que tu idea funcione. Para eso hace falta probarla con gente.</p>` : ""}`;
};
// las cinco veces que se cuenta algo, con una barra por día
const cinco = (k) => {
  const a = S.med[k],
    n = nums(a),
    m = Math.max(1, ...nums(S.med.a), ...nums(S.med.b));
  return `<div class="dias">${a
    .map(
      (_, i) =>
        `<div><i style="--h:${num(a[i]) === null ? 0 : Math.max(3, (100 * num(a[i])) / m).toFixed(1)}%"></i><input id="med-${k}-${i}" data-k="med-${k}-${i}" inputmode="decimal" maxlength="6" value="${esc(a[i])}" autocomplete="off"><label for="med-${k}-${i}">${T().med.dia || "Día"} ${i + 1}</label></div>`,
    )
    .join("")}</div>${n.length ? `<p class="res">${dice(k)}${n.length < 5 ? `, con ${n.length} ${n.length === 1 ? "medición" : "mediciones"}` : ""}</p>` : ""}`;
};
// o a cuántos les pasa de los que se preguntó o miró, con diez cuadraditos
const varias = (k) => {
  const a = S.med["p" + k],
    v = medido(k);
  return `<div class="juntos">${[
    `¿Cuánt${/^(avisos|estudiantes)/.test(unidad()) ? "o" : "a"}s ${unidad() || "preguntaste o miraste"}, en total?`,
    "¿En cuántos casos se cumple?",
  ]
    .map(
      (t, i) =>
        `<div class="campo"><label for="med-p${k}-${i}">${t}</label><input id="med-p${k}-${i}" data-k="med-p${k}-${i}" inputmode="numeric" maxlength="5" value="${esc(a[i])}" autocomplete="off"></div>`,
    )
    .join(
      "",
    )}</div>${mal2(k) ? `<p class="aviso mal" role="alert">No pueden ser más que el total. Revisá los dos números.</p>` : v === null ? "" : `${cuadros(10, v, 0, `${r1(v)} de cada 10`)}<p class="res">${dice(k)}</p>`}`;
};
const toma = (k) => (esP() ? varias(k) : cinco(k));
// n cuadraditos: los primeros en celeste y los que siguen en amarillo. El que queda a medias se pinta a medias
const cuadros = (n, a, b, et) => {
  const F = n === 10 ? 10 : 20,
    c = 10,
    pinta = (i, d, h, col) => {
      const x = Math.max(0, Math.min(1, d - i)),
        y = Math.max(0, Math.min(1, h - i));
      return y > x
        ? `<rect class="${col}" x="${(i % F) * c + 1 + x * 8}" y="${Math.floor(i / F) * c + 1}" width="${((y - x) * 8).toFixed(2)}" height="8"/>`
        : "";
    };
  return `<svg class="cuadros" viewBox="0 0 ${F * c} ${(n / F) * c}" role="img" aria-label="${esc(et)}">${Array.from({ length: n }, (_, i) => `<rect x="${(i % F) * c + 1}" y="${Math.floor(i / F) * c + 1}" width="8" height="8"/>${pinta(i, 0, a, "hoy")}${pinta(i, a, a + b, "mas")}`).join("")}</svg>`;
};
// el mapa de las escuelas rurales con sus hospitales, sobre el relieve de la provincia
let MB = null;
const ancho = () => {
  const z = $("zona"),
    c = z && getComputedStyle(z);
  return Math.max(240, Math.min(640, c ? z.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) : innerWidth - 40));
};
const dibujo = (t, an, al) => {
  const e = esc_(S.pv),
    [, , , , w, h] = D.M[S.pv],
    m = marco(S.pv, Math.min(an / w, al / h)),
    c = corte(),
    a = S.map[t],
    ver = a.ok ? mide(a.n) : t && !a.n ? mide(S.map[0].n) : mide(),
    chica = al < 300 ? 0.7 : 1,
    p = (x) => x.toFixed(1),
    cruz = (q, l) => `<use href="#cruz" x="${p(m.X(q) - l / 2)}" y="${p(m.Y(q) - l / 2)}" width="${l}" height="${l}"/>`,
    n = a.n || (t ? S.map[0].n : ""),
    q = n && e.find((s) => s[3] === n && !s[4]),
    der = q && m.X(q) > m.W * 0.6;
  if (al > 300) MB = { e, X: m.X, Y: m.Y, t };
  return `<svg${al > 300 ? ' id="mb"' : ""} class="esc-mapa" viewBox="0 0 ${p(m.W)} ${p(m.H)}" style="max-width:${p(m.W)}px" role="img" aria-label="${esc(`${lugar()}, con sus ${e.length} secundarias rurales y los hospitales públicos. ${ver.l} escuelas están a más de ${c} kilómetros`)}"><defs><symbol id="cruz" viewBox="0 0 256 256"><rect width="256" height="256" rx="48" fill="#fff" stroke="#18212b" stroke-width="20"/><path d="${IC.cruz}" fill="#18212b" transform="translate(51 51) scale(.6)"/></symbol></defs><image href="${img("r" + S.pv)}" width="${p(m.W)}" height="${p(m.H)}"/>${q ? `<circle class="alcance" cx="${p(m.X(q))}" cy="${p(m.Y(q))}" r="${p(c * m.km)}"/>` : ""}${D.H.filter(
    (z) => m.X(z) > 2 && m.X(z) < m.W - 2 && m.Y(z) > 2 && m.Y(z) < m.H - 2,
  )
    .map((z) => cruz(z, 13 * chica))
    .join("")}${e
    .map((s, i) => [s, ver.k[i] > c])
    .sort((x, y) => x[1] - y[1])
    .map(([s, l]) => `<circle class="${l ? "lejos" : "cerca"}" cx="${p(m.X(s))}" cy="${p(m.Y(s))}" r="${p((l ? 5 : 3.6) * chica)}"/>`)
    .join(
      "",
    )}${q ? `${cruz(q, 24 * chica)}<text x="${p(m.X(q) + (der ? -17 : 17) * chica)}" y="${p(m.Y(q) + 5)}" text-anchor="${der ? "end" : "start"}">${esc(n)}</text>` : ""}</svg>`;
};
const MEM = (r, n, m) => (r === "" ? "" : +r >= m ? "Funcionó según lo que fijaste antes." : "No llegó a lo que fijaste antes. Es información, no un fracaso.");
const BAN = {
  mapa: () => {
    const e = esc_(S.pv),
      c = corte(),
      b = mide(),
      ap = e.filter((s) => s[4]).length,
      t = S.map[0].ok ? 1 : 0,
      a = S.map[t],
      L = [...new Set(e.filter((s) => !s[4]).map((s) => s[3]))].sort((x, y) => x.localeCompare(y, "es"));
    const res = (i) => {
      const m = mide(S.map[i].n),
        p = CU[S.map[i].r],
        f = (b.l - m.l) / b.l;
      return `<p class="res">${acer(b, m)}</p><p>Eran ${b.l} a más de ${c} km y quedan ${m.l}. ${f >= p[1] && f <= p[2] ? "Es lo que esperabas." : `Esperabas "${p[0].toLowerCase()}". ¿Qué no habías tenido en cuenta?`} La más lejana ${m.m < b.m - 0.05 || m.w !== b.w ? `pasa a ser la de ${esc(m.w)}, a ${r1(m.m)} km` : `sigue siendo la de ${esc(b.w)}, a ${r1(b.m)} km`}.</p>`;
    };
    return `<section class="preg"><h2 id="q-mapa" tabindex="-1">¿Dónde pondrías un hospital más?</h2>${
      b.l
        ? `<p>Hoy son ${b.l} de ${e.length} las secundarias rurales a más de ${c} km de un hospital público con internación.</p>`
        : `<p>Ninguna está a más de ${c} km. Probá con una distancia menor.</p>`
    }<div class="tramo" role="group" aria-label="Desde qué distancia es lejos">${[10, 20, 30, 50].map((x) => bt("corte", x, x + "\u00a0km", "", pulsado(x === c) + (S.map[0].ok ? " disabled" : ""))).join("")}</div><div class="agua sobre">${dibujo(t, ancho(), 480)}</div><ul class="clave"><li><i class="lejos"></i>A más de ${c} km</li><li><i class="cerca"></i>Más cerca</li><li><i class="hosp">${ic("cruz")}</i>Hospital</li></ul>${
      S.map[0].ok ? `<div class="prueba"><h3>Primera prueba: ${esc(S.map[0].n)}</h3>${res(0)}</div>` : ""
    }${
      b.l
        ? `<div class="prueba"><h3>${t ? "Segunda prueba: cambiá solo el lugar" : "Elegí el lugar"}</h3>${
            a.ok
              ? `<p><b>${esc(a.n)}</b></p>${res(t)}${bt("remapa", 1, "Cambiar la segunda", "borde")}`
              : `<div class="campo"><label for="lug">Tocá el mapa o elegí de la lista</label>${sel(
                  "lug",
                  L.filter((n) => !t || n !== S.map[0].n).map((n) => [n, n]),
                  a.n,
                  "Elegir",
                )}</div>${
                  a.n
                    ? `<h3 id="q-rmapa" tabindex="-1">De las ${b.l} que están lejos, ¿cuántas se acercarían?</h3>${opciones(
                        "rmapa",
                        CU.map((x) => x[0]),
                        a.r,
                        "par",
                      )}<button type="button" class="lleno" id="b-vmapa" data-a="vmapa" data-x="1"${a.r < 0 ? " disabled" : ""}>Ver qué pasa</button>`
                    : ""
                }`
          }${t ? bt("remapa", 0, "Empezar de nuevo", "texto") : ""}</div>`
        : ""
    }<p class="ay">Distancia en línea recta, no por camino, y sin contar salitas.${ap ? ` ${ap} de las ${e.length} escuelas están ubicadas de forma aproximada.` : ""}</p>${EOX}</section>`;
  },
  numeros: () => {
    const M = metas(),
      t = S.num[0].ok ? 1 : 0,
      u = T().u,
      tr = S.pr === "transito",
      mo = S.pr === "monte",
      q = cubos(),
      a = S.num[t];
    const res = (i) => {
      const g = M.find((m) => m.k === S.num[i].g),
        p = q[S.num[i].r],
        hoy = T().mal ? 100 - cur() : cur();
      return `<p class="res">${g.n < 1 ? "Menos de 1" : nf(g.n)} ${u[1]}${tr ? " menos" : mo ? " que no se perderían" : ""}</p><p>${g.n >= p[1] && g.n < p[2] ? "Es lo que esperabas." : `Esperabas ${p[0].toLowerCase()}. ¿Te sorprende el tamaño?`} ${g.x || ""}</p>${
        tr || mo
          ? ""
          : `${cuadros(100, hoy, g.b, `De cada 100: ${r1(hoy)} hoy, ${r1(g.b)} más con la meta`)}<ul class="clave"><li><i class="hoy"></i>${r1(hoy)} de cada 100, hoy ${T().tiene}</li><li><i class="mas"></i>${r1(g.b)} más, con la meta</li><li><i class="nada"></i>${r1(Math.max(0, 100 - hoy - g.b))}, ${T().falta} todavía</li></ul>`
      }`;
    };
    return `<section class="preg"><h2 id="q-numeros" tabindex="-1">¿De qué tamaño es?</h2><p>En ${esc(sitio())}, ${fraseDe(cur())}.</p>${t ? `<div class="prueba"><h3>Primera prueba: ${mi(M.find((m) => m.k === S.num[0].g).t)}</h3>${res(0)}</div>` : ""}<div class="prueba"><h3>${t ? "Segunda prueba: cambiá solo la meta" : "Elegí una meta"}</h3>${
      a.ok
        ? `<p><b>${M.find((m) => m.k === a.g).t}</b></p>${res(t)}${bt("renum", 1, "Cambiar la segunda", "borde")}`
        : `<div class="ops">${M.filter((m) => !t || m.k !== S.num[0].g)
            .map((m) => bt("gnum", m.k, m.t, "op", pulsado(a.g === m.k)))
            .join("")}</div>${
            a.g
              ? `<h3 id="q-rnum" tabindex="-1">¿Cuánt${/^(hogares|estudiantes)/.test(u[1]) ? "o" : "a"}s ${u[1]} serían?</h3>${opciones(
                  "rnum",
                  q.map((x) => x[0]),
                  a.r,
                  "par",
                )}<button type="button" class="lleno" id="b-vnum" data-a="vnum" data-x="1"${a.r < 0 ? " disabled" : ""}>Ver qué pasa</button>`
              : ""
          }`
    }${t ? bt("renum", 0, "Empezar de nuevo", "texto") : ""}</div>${S.num[1].ok ? `<p class="aviso">¿Cuál de las dos metas les pedirías a quienes deciden? ¿Qué parte de eso cambia tu idea?</p>` : ""}</section>`;
  },
  medir: () => {
    const m = T().med,
      P = esP(),
      a = medido("a"),
      b = medido("b"),
      j = juicio(),
      listo = S.med.cam.trim() && num(S.med.meta) !== null && a !== null,
      solo = T().b || S.pr === "propio";
    return `<section class="preg"><h2 id="q-medir" tabindex="-1">Primero, cómo está hoy</h2>${solo ? "" : "<p>El dato del principio no dice qué pasa donde estás. Contá algo que sí puedas contar.</p>"}${campo("med-que", "¿Qué vas a contar?", S.med.que || m.que, { ay: "Siempre lo mismo y de la misma manera." })}<div class="tramo" role="group" aria-label="Cómo lo vas a contar">${bt("modo", "d", m.dia ? "Cinco lluvias" : "Cinco días", "", pulsado(!P))}${bt("modo", "p", "A varias personas o cosas", "", pulsado(P))}</div>${campo("med-esp", "¿Cuánto esperás que dé?", S.med.esp, { l: 1, ay: `${May(uni())}. Escribilo antes de medir.` })}${det(
      "toma-a",
      "Anotar lo que medí",
      `${toma("a")}<p class="ay">${P ? "Anotá solo cuántas, sin nombres." : "Anotalas también en papel, y volvé cuando tengas las cinco."}</p>${a !== null && S.med.esp.trim() ? `<p>Esperabas ${esc(S.med.esp)}. ¿Qué no habías tenido en cuenta?</p>` : ""}`,
      "abre",
    )}</section><section class="preg"><h2 id="q-cambio" tabindex="-1">Después, un solo cambio</h2>${campo("med-cam", "¿Qué vas a cambiar?", S.med.cam, { l: 1, ay: S.id >= 0 && S.ideas[S.id].trim() ? `Puede ser tu idea: ${esc(mi(S.ideas[S.id].trim()))}.` : "Una sola cosa, para saber qué influyó." })}${campo("med-meta", `${P ? "¿Con cuántas de cada 10" : "¿Con cuánto"} dirías que funcionó?`, S.med.meta, { l: 1, m: "decimal", n: 6, ay: `${m.mejor === "baja" ? "Ese número o menos" : "Ese número o más"}. Se decide antes de ver el resultado.` })}${det(
      "toma-b",
      "Anotar la segunda medición",
      listo
        ? `${toma("b")}${
            j === null
              ? ""
              : `<p class="res">De ${r1(a)} a ${r1(b)} ${uni()}.</p><p>${P && num(S.med.pa[0]) !== num(S.med.pb[0]) ? "El total no es el mismo las dos veces: si cambió a quiénes les preguntaste, la diferencia puede venir de ahí. " : ""}${j ? "Llegó a lo que fijaste antes." : "No llegó a lo que fijaste antes. Es información, no un fracaso."}</p>${campo("med-otra", `¿Qué más cambió entre una ${P ? "vez" : "semana"} y la otra?`, S.med.otra, { l: 1, ay: "Si cambió algo más, no se sabe cuál de las dos cosas influyó. Repetirlo ayuda." })}`
          }`
        : "<p>Se completa cuando estén la primera medición, el cambio y el número que buscás.</p>",
      "abre",
    )}</section>`;
  },
  personas: () => {
    const p = S.per,
      n = (d, h) => Array.from({ length: h - d + 1 }, (_, i) => [String(i + d), String(i + d)]),
      id = S.id >= 0 && S.ideas[S.id].trim();
    return `<section class="preg"><h2 id="q-personas" tabindex="-1">Prepará la prueba</h2>${campo("per-que", "¿Qué le vas a mostrar o pedir a la gente?", p.que, { ay: id ? `Una versión barata de tu idea: un papel, una lista, un aviso.` : "Una versión barata: un cartel en papel, una lista, un aviso." })}<div class="juntos"><div class="campo"><label for="pn">¿Con cuántas personas?</label>${sel(
      "pn",
      [3, 4, 5, 6, 8, 10].map((x) => [String(x), String(x)]),
      String(p.n),
    )}</div><div class="campo"><label for="pm">¿Cuántas tienen que lograrlo?</label>${sel("pm", n(1, p.n), String(p.m))}</div></div><p class="ay">Fijalo antes de probar. Elegí personas que no sepan de qué se trata, y no hagas llamadas de emergencia ni pruebas riesgosas.</p></section><section class="preg"><h2 id="q-r1" tabindex="-1">Cuando la pruebes</h2><div class="campo"><label for="r1">¿Cuántas lo lograron?</label>${sel("r1", n(0, p.n), p.r1, "Todavía no la probé")}</div>${
      p.r1 === ""
        ? ""
        : `<p class="res">${p.r1} de ${p.n}</p><p>${MEM(p.r1, p.n, p.m)}</p>${campo("per-cam", "¿Qué vas a cambiar?", p.cam, { l: 1, ay: "Una sola cosa." })}<div class="campo"><label for="r2">Con el cambio, ¿cuántas lo lograron?</label>${sel("r2", n(0, p.n), p.r2, "Todavía no la probé")}</div>${p.r2 === "" ? "" : `<p class="res">${p.r1} de ${p.n}, y después ${p.r2} de ${p.n}</p><p>${MEM(p.r2, p.n, p.m)} Con tan pocas personas es una pista, no una prueba definitiva.</p>`}`
    }</section>`;
  },
};
// ---------------------------------------------------------------- Mover y Dejar
const Mover = () =>
  `<section class="preg">${campo("qui", "¿Quién puede resolverlo?", S.qui, { l: 1, ay: "También sirve quien pueda autorizarlo o dar el dato." })}${campo(
    "ped",
    "¿Qué le pedís?",
    S.ped,
    {
      ay: S.prom.trim() ? "Por ejemplo, en qué estado está lo que se prometió." : "Un dato, una respuesta, un permiso o una decisión.",
    },
  )}${campo("hac", "¿Qué vas a hacer vos?", S.hac, { ay: "Algo que no necesite permiso de nadie." })}<div class="campo"><label for="fec">¿Cuándo volvés a preguntar?</label><input type="date" id="fec" data-k="fec" value="${esc(S.fec)}"></div></section><section class="preg"><h2 id="q-nota">La nota, lista para mandar</h2><div id="nota" class="carta" tabindex="0" role="region" aria-labelledby="q-nota">${esc(nota())}</div>${bt("conota", 1, ic("copiar") + "Copiar la nota", "borde")}<p class="ay">Si sos menor, la firma la escuela o un adulto. Anotá cuándo la mandaste, cuándo contestaron y cuándo se hizo: que la aprueben no quiere decir que se haga.</p></section>`;
const Dejar = () =>
  S.ej
    ? `<p class="aviso">El curso y lo que averiguó son inventados. Los datos de Jujuy son reales.</p><p>Así queda una ficha cuando alguien hizo los siete pasos: la idea no funcionó de entrada, cambió una sola cosa y volvió a probar.</p>`
    : `<section class="preg">${S.ini.trim() ? `<blockquote>${esc(S.ini.trim())}</blockquote>` : ""}${campo("ah", S.ini.trim() ? "Eso creías al principio. ¿Y ahora?" : "¿Por qué creés ahora que pasa?", S.ah, { ay: "Cambiar de idea es un buen resultado." })}</section>${preg("est", "Lo que esperabas, ¿se sostuvo?", S.est, opciones("est", ES, ES.indexOf(S.est)))}<section class="preg">${campo("fal", "¿Qué queda sin averiguar?", S.fal)}</section>`;
// lo que se suma al imprimirla y en la pantalla no se ve: arriba, de quién es y el día, y al pie, la dirección del problema
const firma = () => (S.ej ? "" : `<p class="firma"><span>Quién la hizo</span><i></i><span>${largo(new Date().toLocaleDateString("sv"))}</span></p>`),
  direccion = () => `<p class="dir">${location.host}${location.pathname}?problema=${cual(S)}</p>`;
// lo que ya está escrito, con la imagen del lugar arriba
const hoja = () =>
  `<h2>${esc(titulo())}</h2>${sitio() || S.ej ? `<p class="lug">${esc(sitio())}${S.ej ? ". Ejemplo inventado, con datos reales" : ""}</p>` : ""}${firma()}${ficha()
    .map(([h, x]) => `<h3>${h}</h3>${x.map((y) => `<p>${esc(y)}</p>`).join("")}`)
    .join("")}${
    tareas().length
      ? `<h3>Lo que falta hacer</h3><ul>${tareas()
          .map((x) => `<li>${esc(x)}</li>`)
          .join("")}</ul>`
      : ""
  }${direccion()}`;
const V = [Ver, Escuchar, Desarmar, Elegir, Probar, Mover, Dejar];
// ---------------------------------------------------------------- el dibujo
const M_ = {},
  TITULO = document.title;
const pinta = (id, h) => {
  if ($(id) && M_[id] !== h) (($(id).innerHTML = h), (M_[id] = h));
};
const encabezado = () =>
  `<div id="rot">${bt("paso", -1, ic("atras") + "<span>Problemas</span>", "atras", ' aria-label="Volver a los problemas"')}<div class="quien">${mini(S.pr)}<p><b>${esc(titulo())}</b><small>${esc(sitio())}</small></p></div>${bt("ficha", 1, `${ic("ficha")}<span>Mi ficha</span><span>Ficha</span>`, "borde", ' aria-label="Mi ficha"')}</div>${S.ej ? "" : `<nav id="pasos" aria-label="Los siete pasos">${PASOS.map((p, i) => `<button type="button" id="p-${i}" data-a="paso" data-x="${i}"${i === S.v ? ' aria-current="step"' : ""}>${p[0]}${hecho(i) ? ic("listo") + '<span class="sr">, hecho</span>' : ""}</button>`).join("")}</nav>`}`;
// la barra de abajo: siempre se puede seguir, también sin haber contestado
const pie = () => {
  if (sinLugar()) return "";
  const va = (v, sb, t, c, id) => `<button type="button" id="${id}" class="${c}" data-a="paso" data-x="${v}${sb ? "_1" : ""}">${t}</button>`,
    atras = S.v === 0 ? S.sb && va(0, 0, "Volver", "borde", "b-ant") : va(S.v - 1, S.v === 1, "Volver", "borde", "b-ant");
  return `${S.ej ? "" : atras || ""}${
    S.ej
      ? va(-1, 0, "Elegir un problema", "lleno", "b-sig")
      : S.v === 6
        ? bt("copiar", 1, ic("copiar") + "Copiar la ficha", "lleno")
        : S.v === 0 && !S.sb
          ? va(0, 1, "Seguir", "lleno", "b-sig")
          : va(S.v + 1, 0, `Seguir a ${PASOS[S.v + 1][0]}`, "lleno", "b-sig")
  }`;
};
// el navegador de adentro de Instagram, de Facebook y de otras aplicaciones no imprime, y el botón no haría nada
const IMPRIME = typeof print === "function" && !/Instagram|FBA[NV]|FB_IAB|; wv\)/.test(navigator.userAgent);
const otras = () => {
  if (S.v !== 6) return "";
  const suyas = () =>
      `${LOC ? bt("olvida", 1, "Dejar de guardarla en este aparato", "texto") : bt("guarda", 1, "Guardarla en este aparato", "texto")}${T().d ? bt("seguir", 1, "Probar lo mismo en otra provincia", "texto") : ""}<button type="button" id="b-otro" class="texto" data-a="paso" data-x="-1">Trabajar otro problema</button>`,
    b = (IMPRIME ? bt("imprime", 1, "Imprimir la ficha", "texto") : "") + (S.ej ? "" : suyas());
  return b && `<div class="otras">${b}</div>`;
};
const clase = () => {
  const P = PASOS[S.v],
    [decir, traban] = consejo(T(), S.v);
  return `<details id="d-clase" class="clase"${S.doc ? " open" : ""}><summary>Para usarlo en clase, unos ${P[2]} minutos${ic("abajo")}</summary><div><p><b>Qué conviene decir.</b> ${decir}</p><p><b>Dónde se traban.</b> ${traban}</p>${T().cui ? `<p><b>Cuidado con este tema.</b> ${esc(T().cui)}</p>` : ""}<p><b>De dónde sale este paso.</b> ${P[5]}</p>${S.v || S.sb ? papel(S.pr, BAJAR, "texto") : ""}</div></details>`;
};
// el título y la bajada de cada pantalla
const cabeza = () =>
  S.ej
    ? ["Un ejemplo terminado", ""]
    : S.v === 0
      ? S.sb
        ? [
            "¿Qué te falta saber?",
            T().b || S.pr === "propio" ? "Marcá lo que más te importe averiguar." : "El dato no dice todo. Marcá lo que más te importe averiguar.",
          ]
        : [T().q, ""]
      : [PASOS[S.v][1], BAJADA[S.v]];
const dib = () => {
  if (LE !== null) return dibLectura();
  if (S.v < 0) enCasa();
  const f = document.activeElement?.id,
    paso = S.v >= 0,
    forma = paso ? "paso" : "entrada",
    mira = S.v === 0 && !S.sb,
    w = $("hoja")?.scrollTop;
  document.title = paso ? `${S.ej ? "Un ejemplo" : PASOS[S.v][0]}: ${titulo()}. Laboratorio | Datina` : TITULO;
  document.documentElement.dataset.lab = paso && S.ej ? "paso ej" : forma; // la barra del sitio y los altos dependen de esto: laboratorio.css
  lab.className = paso ? `paso v${S.v}${mira ? " mira" : ""}${S.ej ? " ej" : ""}` : `entrada${S.el ? " una" : ""}`;
  if (lab.dataset.forma !== forma) {
    lab.dataset.forma = forma;
    for (const k in M_) delete M_[k];
    $("app").innerHTML = paso
      ? `<div id="enc"></div><div id="tra"><div id="tit0"></div><aside id="lado"></aside><div id="zona"></div><div id="pie"></div><div id="cola"></div></div>`
      : "";
  }
  if (!paso) pinta("app", entrada());
  else {
    if (S.v === 4 && !pruebas().includes(S.ban)) S.ban = pruebas().length === 1 ? pruebas()[0] : "";
    const [t, x] = cabeza(),
      l = $("lado");
    pinta("enc", encabezado());
    pinta("tit0", `<h1 id="h1" tabindex="-1">${esc(t)}</h1>${x ? `<p class="bajada">${x}</p>` : ""}`);
    if (l.dataset.hay !== (mira ? "foto" : "ficha")) {
      l.dataset.hay = mira ? "foto" : "ficha";
      l.setAttribute("aria-label", mira ? "El lugar" : "Tu ficha");
      l.innerHTML = mira ? `<div id="foto"></div>` : `<div id="est"></div><div id="hoja" tabindex="0" role="region" aria-label="Lo que ya escribiste"></div>`;
      for (const k of ["foto", "est", "hoja"]) delete M_[k];
    }
    // en Dejar la ficha va después de las preguntas, que la completan
    if (S.v === 6 && !S.ej) $("pie").before(l);
    else $("zona").before(l);
    if (mira) pinta("foto", imagen());
    else (pinta("est", estampa()), pinta("hoja", hoja()));
    pinta("zona", V[S.v]());
    pinta("pie", pie());
    pinta("cola", otras() + (S.ej || !pie() ? "" : clase()));
  }
  if (w && $("hoja")) $("hoja").scrollTop = w;
  if (f && document.activeElement?.id !== f) $(f)?.focus({ preventScroll: true });
  guarda();
};
// un aviso corto que también leen los lectores de pantalla
let AV = 0;
const avisa = (t) => {
  clearTimeout(AV);
  $("avi").textContent = t;
  AV = setTimeout(() => ($("avi").textContent = ""), 6000);
};
// cada pantalla tiene su dirección, laboratorio?problema=hospital-38#escuchar: así el botón de volver del teléfono vuelve una pantalla, y un enlace abre
// ese problema. La entrada es laboratorio, sin nada
const RU = ["ver", "escuchar", "desarmar", "elegir", "probar", "mover", "dejar"],
  ruta0 = () => (S.v === 0 && S.sb ? "averiguar" : RU[S.v]),
  cual = (s) => (s.ej ? "ejemplo" : s.pr + (TEMAS[s.pr].d && s.el ? "-" + s.pv : "")),
  dire = () => (LE !== null ? location.pathname + dirLectura().slice(11) : location.pathname + (S.v < 0 ? "" : `?problema=${cual(S)}#${ruta0()}`)),
  aca = () => [new URLSearchParams(location.search).get("problema"), location.hash.slice(1), new URLSearchParams(location.search).get("leer")];
// nueva: una pantalla más para volver. Si no, es la misma con otra provincia
const anota = (nueva) => {
  if (dire() !== location.pathname + location.search + location.hash) history[nueva ? "pushState" : "replaceState"]({ ...history.state }, "", dire());
};
const pon = (h) => {
  S.sb = h === "averiguar" ? 1 : 0;
  S.v = S.sb ? 0 : Math.max(0, RU.indexOf(h));
  if (sinLugar()) S.v = S.sb = 0;
  S.u = S.v;
};
// abre lo que dice una dirección. Si el problema no existe, dice que no
const abre = (q, h) => {
  if (q === "ejemplo") {
    if (!S.ej) alEjemplo();
    pon("dejar");
    return true;
  }
  const [pr, pv = ""] = q.split("-"),
    t = TEMAS[pr];
  if (!t || (pv && !D.P[pv])) return false;
  if (S.ej) sale();
  if (pr !== S.pr || (t.d && pv && pv !== S.pv)) cambia(pr, t.p || pv || S.mia || S.pv);
  if (t.d) S.el = pv || S.mia ? 1 : 0;
  pon(h);
  return true;
};
const arriba = () => Math.round(lab.getBoundingClientRect().top + scrollY);
const llega = () => {
  const de = LE !== null ? ["h1"] : ["b-tema-" + S.pr, "b-sigue-" + clave(S), "h1"];
  ED = "";
  AB.clear();
  dib();
  const va = () => scrollTo(0, LE !== null ? 0 : S.v < 0 ? YE : arriba());
  va();
  requestAnimationFrame(va); // al volver con el botón del navegador, él mueve la página por su cuenta
  if (S.v < 0 || LE !== null) de.map($).find(Boolean)?.focus({ preventScroll: true });
  else {
    $("h1")?.focus({ preventScroll: true });
    const n = $("pasos"),
      c = n?.querySelector("[aria-current]");
    if (c && n.scrollWidth > n.clientWidth) n.scrollLeft = c.offsetLeft - n.offsetLeft - (n.clientWidth - c.offsetWidth) / 2;
    anima("zona", "llega");
  }
};
// repite una animación: se saca la clase, se obliga a medir y se vuelve a poner
const anima = (q, c) => {
  const e = $(q) || lab.querySelector(q);
  if (!e) return;
  e.classList.remove(c);
  void e.offsetWidth;
  e.classList.add(c);
};
const ir = (v, sb = 0) => {
  if (S.v < 0) YE = scrollY;
  if (v >= 0 && sinLugar()) v = sb = 0;
  S.v = v;
  S.sb = sb;
  if (v >= 0) S.u = v;
  const d = S.cau[S.foco]?.d;
  if (v === 5 && !S.qui && d && d !== DE[5]) S.qui = d; // la nota arranca dirigida a quien decide
  anota(1);
  llega();
};
addEventListener("popstate", () => {
  const [q, h, l] = aca(),
    leia = LE !== null;
  if (l !== null) {
    if (leia && LE === provDe(l)) return;
    return leeDe(provDe(l), 1);
  }
  LE = null;
  if (!q) {
    if (S.v < 0) return leia ? llega() : 0; // un tema de la entrada (#la-casa): va el navegador
    if (S.ej) sale();
    S.v = -1;
    S.sb = 0;
    return llega();
  }
  if (!leia && S.v >= 0 && q === cual(S) && (h === ruta0() || (h !== "averiguar" && !RU.includes(h)))) return;
  if (S.v < 0) YE = scrollY;
  if (!abre(q, h)) S.v = -1;
  llega();
});
// del ejemplo se vuelve a donde se estaba
const sale = () => {
  const { pv = "38", el = 0, mia = "" } = S.de || {};
  S = Object.assign(nuevo(deAca(pv)[0], pv), { el, mia });
};
const alEjemplo = () => {
  const de = { pv: S.pv, el: S.el, mia: S.mia };
  if (!vacio(S)) OT[clave(S)] = S;
  S = Object.assign(nuevo("hospital", "38"), structuredClone(EJEMPLO), { v: S.v, de });
};
const suave = () => (matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth");
// contestada una pregunta, el foco pasa a la que sigue
const sigue = (k) => {
  ED = "";
  dib();
  const s = $("q-" + k)?.closest("section"),
    q = s?.nextElementSibling?.matches(".preg,.mazo") ? s.nextElementSibling.querySelector("h2") : null;
  if (!q) $("q-" + k)?.focus({ preventScroll: true });
  else {
    q.focus({ preventScroll: true });
    q.scrollIntoView({ block: "center", behavior: suave() });
  }
};
const copia = (t, bien, nodo) =>
  (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject())
    .then(() => avisa(bien))
    .catch(() => {
      const r = document.createRange();
      r.selectNodeContents(nodo);
      getSelection().removeAllRanges();
      getSelection().addRange(r);
      avisa("No se pudo copiar sola. Quedó seleccionada: copiala con el teclado.");
    });
const textoFicha = () =>
  [
    [titulo(), sitio()].filter(Boolean).join(", "),
    ...ficha().map(([h, x]) => [h, ...x].join("\n")),
    ...(tareas().length ? ["Lo que falta hacer\n" + tareas().join("\n")] : []),
  ].join("\n\n");
// la ficha en el celular: se abre encima y se cierra con el botón, con Escape o tocando afuera
const abreFicha = () => {
  const d = $("dlg");
  d.innerHTML = `<div><header><h2 id="dlg-t">Mi ficha</h2><button type="button" class="redondo" data-cierra="1" aria-label="Cerrar">${ic("cerrar")}</button></header><div class="hoja" tabindex="0" role="region" aria-label="Lo que ya escribiste">${hoja()}</div><button type="button" class="borde" data-cierra="1">Seguir trabajando</button></div>`;
  d.showModal();
};
const quita = (i) => {
  const k = T().ca.findIndex((c) => c[1] === S.cau[i].t);
  if (k >= 0) S.vis[k] = "n";
  S.cau.splice(i, 1);
  S.foco = S.foco === i ? -1 : S.foco > i ? S.foco - 1 : S.foco;
};
// pasa a la carta que toca. nueva: si cambió la causa y no solo la pregunta
const otra = (nueva) => {
  dib();
  $("q-carta").focus({ preventScroll: true });
  if (nueva) anima(".mazo", "entra");
};
const pone = (n) => {
  if (S.map[MB.t].ok) return;
  S.map[MB.t] = { n, r: -1, ok: 0 };
  dib();
};
// lo que hace cada botón: data-a es el nombre y data-x, con qué
const A = {
  paso: (x) => {
    const [v, sb] = x.split("_");
    if (S.ej) sale();
    if (+v > 0 && sinLugar()) {
      avisa("Primero elegí una provincia.");
      return $("pv").focus();
    }
    ir(+v, sb ? 1 : 0);
  },
  tema: (x) => {
    cambia(x, TEMAS[x].p || S.pv);
    ir(S.u);
  },
  sigue: (x) => {
    if (clave(S) !== x) {
      const o = OT[x];
      cambia(o.pr, o.pv);
    }
    if (T().d) S.el = 1; // lo empezado con el dato de una provincia se retoma en ella
    ir(S.u);
  },
  temas: () => {
    $("q-temas").focus({ preventScroll: true });
    $("q-temas").scrollIntoView({ behavior: suave() });
  },
  todos: () => {
    TODOS = 1;
    dib();
    $("q-muro").focus({ preventScroll: true });
  },
  ejemplo: () => {
    alEjemplo();
    ir(6);
  },
  ed: (x) => {
    ED = x;
    dib();
    $("q-" + x).focus({ preventScroll: true });
  },
  no: (x) => {
    x = +x;
    S.no = S.no.includes(x) ? S.no.filter((i) => i !== x) : [...S.no, x].sort();
    dib();
  },
  con: (x) => {
    S.con = +x;
    sigue("con");
  },
  copre: () =>
    copia(
      [S.con >= 0 ? `Preguntas para ${mi(T().voz[S.con])}` : "Preguntas", ...suyas(), ...S.no.map((i) => T().no[i])].join("\n"),
      "Copiadas. Pegalas en una nota o en un mensaje.",
      lab.querySelector(".charla"),
    ),
  ya: () => {
    S.ya = 1;
    S.pen = 0;
    sigue("ya");
    $("voz-0-q")?.focus();
  },
  pen: () => {
    S.pen = 1;
    S.ya = 0;
    sigue("ya");
  },
  otravoz: () => {
    AB.add("otra-voz");
    dib();
    $("voz-1-q").focus();
  },
  pasa: (x) => {
    const i = carta(),
      t = T().ca[i][1];
    S.vis[i] = x;
    if (x === "s" && !S.cau.some((c) => c.t === t)) S.cau.push({ t, m: "", d: "" });
    if (x !== "s" && S.cau.some((c) => c.t === t)) S.cau = S.cau.filter((c) => c.t !== t);
    otra(x !== "s");
  },
  sabe: (x) => {
    S.cau.find((c) => c.t === T().ca[carta()][1]).m = AP[x];
    otra(1);
  },
  // un paso atrás en el mazo: se borra la última respuesta
  vuelve: () => {
    const i = carta(),
      j = i >= 0 && S.vis[i] === "s" ? i : (i < 0 ? T().ca.length : i) - 1,
      t = T().ca[j][1],
      k = S.cau.findIndex((c) => c.t === t);
    if (k >= 0) quita(k);
    S.vis[j] = "";
    otra(1);
  },
  saca: (x) => {
    quita(+x);
    dib();
    ($("q-cau") || $("q-carta")).focus({ preventScroll: true });
  },
  suma: () => {
    const t = S.otra.trim();
    if (!t) return $("otra").focus();
    if (!S.cau.some((c) => c.t === t)) S.cau.push({ t, m: "", d: "" });
    S.otra = "";
    dib();
    $(`b-marca-${S.cau.length - 1}-0`)?.focus({ preventScroll: true });
  },
  marca: (x) => {
    const [i, j] = x.split("-");
    S.cau[i].m = AP[j];
    dib();
    (lab.querySelector('[data-a="marca"]') || $("q-cau")).focus({ preventScroll: true });
  },
  foco: (x) => {
    if (S.foco !== +x) S.foco = +x;
    sigue("foco");
  },
  // sin causas marcadas, se elige una de las escritas
  toma: (x) => {
    const t = T().ca[+x][1];
    S.vis[x] = "s";
    S.cau.push({ t, m: "Sospecha", d: "" });
    S.foco = S.cau.length - 1;
    sigue("foco");
  },
  dec: (x) => {
    S.cau[S.foco].d = DE[x];
    sigue("dec");
  },
  id: (x) => {
    x = +x;
    if (x < 3 && !S.ideas[x].trim()) S.ideas[x] = T().id[x];
    S.id = x;
    dib();
    if (x === 3) $("ideas-3").focus();
  },
  ban: (x) => {
    S.ban = x;
    sigue("ban");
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
    $("q-mapa").focus({ preventScroll: true });
  },
  remapa: (x) => {
    if (+x) S.map[1] = { n: "", r: -1, ok: 0 };
    else S.map = nuevo().map;
    dib();
    $("q-mapa").focus({ preventScroll: true });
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
    $("q-numeros").focus({ preventScroll: true });
  },
  renum: (x) => {
    if (+x) S.num[1] = { g: "", r: -1, ok: 0 };
    else S.num = nuevo().num;
    dib();
    $("q-numeros").focus({ preventScroll: true });
  },
  conota: () => copia(nota(), "Copiada. Pegala en un correo o en un mensaje.", $("nota")),
  est: (x) => {
    S.est = ES[x];
    sigue("est");
  },
  ficha: abreFicha,
  imprime: () => print(),
  copiar: () => copia(textoFicha(), "Copiada. Pegala en un documento o en un mensaje.", $("hoja")),
  guarda: () => {
    try {
      localStorage.setItem("lab2", JSON.stringify(S));
      LOC = 1;
      avisa("Guardada. Cuando vuelvas a esta página desde este aparato, va a estar.");
    } catch {
      avisa("Este navegador no deja guardar. Copiá la ficha y pegala en un documento.");
    }
    dib();
    $("b-olvida-1")?.focus({ preventScroll: true });
  },
  olvida: () => {
    LOC = 0;
    try {
      localStorage.removeItem("lab2");
      localStorage.removeItem("lab2-otros");
    } catch {}
    avisa("Ya no se guarda en este aparato. Sigue en esta pestaña hasta que la cierres.");
    dib();
    $("b-guarda-1").focus({ preventScroll: true });
  },
  // se pide dos veces, porque no se puede deshacer
  borra: (x) => {
    if (+x === 1) BO = 1;
    else {
      BO = LOC = 0;
      OT = {};
      LC = {};
      guardaLectura();
      S = Object.assign(nuevo(S.pr, S.pv), { el: S.el, mia: S.mia });
      try {
        localStorage.removeItem("lab2");
        localStorage.removeItem("lab2-otros");
      } catch {}
      avisa("Borrado.");
    }
    dib();
    ($("b-borra-2") || $("h1")).focus({ preventScroll: true });
  },
  // la lectura de una provincia: lectura.js
  leer: (x) => leeDe(x, 1),
  corrige: (x) => {
    const c = (leidas().co[x] ||= { si: 0, t: "" });
    c.si = c.si ? 0 : 1; // deshacerlo no borra lo escrito: vuelve si se corrige otra vez
    dib();
    $((c.si ? "le-" : "b-corrige-") + x).focus();
  },
  // si conoce el lugar: tocar otra vez lo mismo lo saca
  conoce: (x) => {
    const k = x.slice(0, -2),
      i = +x.slice(-1),
      v = leidas().ve;
    v[k] === i ? delete v[k] : (v[k] = i);
    dib();
  },
  envia: enviaLectura,
  copialo: () => {
    $("d-mensaje").open = true;
    copia(mensaje(), "Copiado. Pegalo en un correo o en un mensaje.", $("mensaje"));
  },
  pasala: () => copia(new URL(dirLectura(), location.href).href, "Copiado. Pegalo en un mensaje para alguien que viva ahí.", $("h1")),
  acasa: () => {
    const p = LE;
    LE = null;
    S.v = -1;
    enProvincia(p);
    YE = 0;
    anota(1);
    llega();
  },
  // la misma idea en otra provincia: queda lo pensado y se vuelve a probar
  seguir: () => {
    const a = S,
      n = nuevo(
        a.pr,
        PV.find((p) => p !== a.pv && val(p) !== undefined),
      );
    OT[clave(a)] = a;
    S = Object.assign(n, {
      v: a.v,
      vis: [...a.vis],
      cau: a.cau.map((c) => ({ ...c, m: "Sospecha" })),
      foco: a.foco,
      como: a.como,
      para: a.para,
      ideas: [...a.ideas],
      id: a.id,
      afu: a.afu,
      per: { ...a.per, r1: "", r2: "", cam: "" },
    });
    ir(0);
  },
};
// ---------------------------------------------------------------- lo que pasa al tocar y al escribir
$("app").addEventListener("click", (e) => {
  const b = e.target.closest("[data-a]");
  if (b?.matches("a")) {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return; // se abre aparte
    e.preventDefault();
  }
  if (b) return A[b.dataset.a](b.dataset.x);
  if (LE !== null) return;
  const p = e.target.closest("[data-p]");
  if (p) return provincia(p.dataset.p);
  const c = e.target.closest("[data-c]");
  if (c && c.dataset.c !== S.pv) return ((S.cmp = c.dataset.c), dib());
  const q0 = e.target.closest("[data-dp]");
  if (q0) return departamento(q0.dataset.dp);
  const m = e.target.closest("#mb");
  if (m) {
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.getScreenCTM().inverse()),
      d = (s) => (MB.X(s) - q.x) ** 2 + (MB.Y(s) - q.y) ** 2,
      z = MB.e.filter((s) => !s[4] && !(MB.t && s[3] === S.map[0].n));
    if (z.length) pone(z.reduce((x, y) => (d(y) < d(x) ? y : x))[3]);
  }
});
// en la entrada, elegir provincia cambia la pantalla. En Ver, cambia el lugar del mismo problema
const provincia = (p) => {
  if (S.v >= 0) {
    if (D.V[S.pr]?.[p] === undefined) return;
    mudar(p);
  } else {
    if (p) enProvincia(p);
    else enTodas();
    scrollTo(0, 0);
  }
  anota();
  dib();
};
// "Ver todo el país", al lado de la provincia elegida en la barra del sitio, también vale para la entrada
$("chip-borrar")?.addEventListener("click", () => {
  if (LE !== null) enTodas();
  else if (S.v < 0) provincia("");
  else S.mia = "";
});
const departamento = (x) => {
  S.dp = x;
  S.num = nuevo().num;
  dib();
};
$("dlg").addEventListener("click", (e) => {
  if (e.target === $("dlg") || e.target.closest("[data-cierra]")) $("dlg").close();
});
// pasar por una foto marca su lugar en el mapa
for (const [ev, on] of [
  ["pointerover", 1],
  ["pointerout", 0],
  ["focusin", 1],
  ["focusout", 0],
])
  $("app").addEventListener(ev, (e) => {
    const k = e.target.closest?.(".lugar")?.dataset.x;
    if (k) lab.querySelector(`circle[data-k="${k}"]`)?.classList.toggle("on", !!on);
  });
$("app").addEventListener("input", (e) => {
  const t = e.target;
  if (t.dataset.r) {
    const f = t.closest("figure"),
      d = D.F[t.dataset.r],
      [a, b] = d.antes ? [d.antes, d.dia] : [d.dia, d.otra];
    f.style.setProperty("--x", t.value);
    return t.setAttribute("aria-valuetext", mitad(+t.value, a, b));
  }
  const k = t.dataset.k;
  if (!k) return;
  if (LE !== null) return escribeLectura(t);
  ruta(k, t.value);
  guarda();
  if (k === "otra") return;
  pinta("hoja", hoja());
  if ($("nota")) $("nota").textContent = nota();
});
// Salir de un campo puede cambiar la pantalla. Si en ese momento se está tocando un botón, se espera a que termine el toque: redibujar antes lo perdería
let ABAJO = 0,
  PEND = 0;
const luego = () => (ABAJO ? (PEND = 1) : setTimeout(dib));
addEventListener("pointerdown", () => (ABAJO = 1), true);
for (const ev of ["pointerup", "pointercancel"])
  addEventListener(
    ev,
    () => {
      ABAJO = 0;
      if (PEND) ((PEND = 0), setTimeout(dib));
    },
    true,
  );
$("app").addEventListener("change", (e) => {
  const t = e.target,
    v = t.value;
  if (LE !== null) {
    if (t.id === "pv") leeDe(v);
    else if (MAL) luego();
    return;
  }
  if (t.id === "pv") {
    if (v || S.v < 0) provincia(v);
    return;
  }
  if (t.id === "dp") return departamento(v);
  if (t.id === "lug") return v && pone(v);
  if (t.id === "cmp") S.cmp = v;
  else if (t.id === "pn") {
    S.per.n = +v;
    S.per.m = Math.min(S.per.m, +v);
    S.per.r1 = S.per.r2 = "";
  } else if (t.id === "pm") S.per.m = +v;
  else if (t.id === "r1") {
    S.per.r1 = v;
    if (v === "") S.per.r2 = "";
  } else if (t.id === "r2") S.per.r2 = v;
  else if (!/^(med-|ideas-|tit|voz-|ini)/.test(t.id)) return;
  luego();
});
// un clic en el resumen abre o cierra: se anota para que siga igual al redibujar
$("app").addEventListener(
  "toggle",
  (e) => {
    const k = e.target.id.slice(2);
    if (k === "clase") {
      S.doc = e.target.open ? 1 : 0;
      guarda();
    } else if (e.target.open) AB.add(k);
    else AB.delete(k);
  },
  true,
);
// Enter en "Otra causa" la agrega
$("app").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.id === "otra") {
    e.preventDefault();
    A.suma();
  }
});
// el mapa de las escuelas se dibuja para el ancho que hay. En el celular, el teclado cambia solo el alto
let AN = innerWidth;
addEventListener("resize", () => {
  if (innerWidth !== AN && S.v >= 0) {
    AN = innerWidth;
    clearTimeout(PEND_R);
    PEND_R = setTimeout(dib, 150);
  }
});
let PEND_R = 0;
// ---------------------------------------------------------------- el arranque
const arranca = () => {
  const [q, h, l] = aca(),
    habia = carga(),
    // un enlace que manda otra persona abre el problema desde el principio, y lo propio, en la pantalla donde estaba
    mio = habia && [S, ...Object.values(OT)].some((s) => cual(s) === q);
  S.v = -1;
  S.sb = 0;
  if (!q && S.ej) sale();
  adopta();
  LC = lee(pestana, "lab2-lee") || {};
  // quien ya eligió su provincia en el sitio no la elige otra vez
  if (l !== null) {
    PASADO = 1;
    leeDe(l ? provDe(l) : S.mia);
    if (l && !LE) avisa("No encontramos esa provincia. Elegila de la lista.");
    return;
  }
  const no = q && !abre(q, mio ? h : "");
  // la entrada ya viene escrita en la página: si es la que corresponde, no se vuelve a dibujar
  const escrita = $("ent") && S.v < 0 && !S.el && vacio(S) && !Object.keys(OT).length && !LOC;
  if (escrita) {
    lab.dataset.forma = "entrada";
    M_.app = entrada();
  }
  dib();
  if (S.v >= 0) {
    anota();
    if (scrollY < arriba()) scrollTo(0, arriba());
  } else if (no) {
    anota();
    avisa("No encontramos ese problema. Elegí otro.");
  } else if (h && !escrita) $(h)?.scrollIntoView();
};
arranca();
