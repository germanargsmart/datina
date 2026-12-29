/* Migración interna (25 de noviembre de 2026, docs/roadmap/MUDANZAS.md). Pedido del autor: la versión argentina de "¿Dónde gana y dónde pierde gente
   Guadalajara?" y de la migración entre provincias, con el diseño de Rutas comerciales.
   Lo copia 03_construir_sitio.py a sitio/mudanzas.js y lo pide solo migracion-interna.html. Lee datos/mudanzas.json (scripts/mudanzas_sitio.py),
   datos/provincias.geojson, datos/departamentos.topo.json y datos/vecinos.topo.json. Dibuja con D3, sin otra biblioteca.
   Tres vistas: las mudanzas entre jurisdicciones (la matriz del cuadro 15 del Censo 2022), el cambio de población entre los dos censos y las viviendas sin
   personas, estas dos por departamento. Los textos no llevan cifras escritas a mano: salen de los datos.
   Celeste es saldo positivo y ámbar negativo: ni bueno ni malo, por eso no van verde y rojo. La trama marca las jurisdicciones cuyo signo depende de cómo se
   cuente a quienes no dijeron de qué provincia venían. */
(() => {
  "use strict";
  // todos los textos de la herramienta (desde el 29 de diciembre de 2026, por el inglés): el código de abajo no escribe ninguno. Las cifras llegan ya
  // escritas, y las cantidades de las que depende una palabra, como número
  const yE = s => (/^h?[ií](?![aeiouáéíóú])/i.test(s) ? "e " : "y ") + s;
  const PALABRA = ["cero", "una", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"];
  const mayus = s => s[0].toUpperCase() + s.slice(1);
  const TIPO = {comunas: "comunas", partidos: "partidos", departamentos: "departamentos"};
  const ES = {
    idioma: "es-AR",
    lista: a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " " + yE(a[a.length - 1]),
    // de noche las líneas van de lo tenue a lo brillante, no de lo claro a lo oscuro (la ayuda de la plantilla)
    ayudaDia: "clara y termina oscura",
    ayudaNoche: "tenue y termina brillante",
    cargados: "Datos cargados.",
    corto: (c, n) => ({"86": "Sgo. del Estero", "94": "T. del Fuego"})[c] || n,
    millones: v => `${v} millones`,
    motivo: {uso_temporal: "Vacaciones o fin de semana", alquiler_venta: "En alquiler o en venta", en_construccion: "En construcción",
      residentes_ausentes: "Sus habitantes no estaban", oficina_comercio: "Oficina, consultorio o comercio", otra_situacion: "Otra situación"},
    // el mapa y sus cuadros. a y b son dos jurisdicciones, con su nombre
    mapa: "Mapa de la Argentina. Las listas y las tablas tienen los mismos datos",
    tocaLinea: "Tocá la línea para ver el detalle",
    cInmigrantes: "Inmigrantes interprovinciales:",
    cEmigrantes: "Emigrantes interprovinciales:",
    cSaldo: "Saldo migratorio:",
    cDudoso: " (signo indeterminado)",
    cPersonas: v => `${v} personas`,
    par: (a, b) => `${a} y ${b}`,
    deA: (a, b) => `De ${a} a ${b}`,
    netoIgual: "Fueron tantas personas en un sentido como en el otro",
    neto: (a, n, b) => `Llegaron a ${a} ${n} personas más de las que salieron hacia ${b}`,
    saldoPara: (v, a) => `${v} para ${a}`,
    cCambio: (v, antes, u, juntos) => `${v} de ${antes} a ${u}${juntos ? ` (${juntos} juntos)` : ""}`,
    cHabitantes: (n, u) => `${n} habitantes en ${u}`,
    cViviendas: (v, motivo) => `${v} de las viviendas, ${motivo ? motivo.toLowerCase() : "sin personas"}`,
    de: (n, total) => `${n} de ${total}`,
    // los tramos de la población (b: los cortes de los colores) y la clave de colores
    tramos: b => [`Bajó ${-b[0]}% o más`, `Bajó menos de ${-b[0]}%`, `Subió menos de ${b[2]}%`, `Subió de ${b[2]}% a ${b[3]}%`, `Subió de ${b[3]}% a ${b[4]}%`, `Subió ${b[4]}% o más`],
    leyMenos: v => `menos de ${v}%`,
    leyMas: v => `${v}% o más`,
    leyEntre: (a, b) => `${a} a ${b}%`,
    leySinDato: "Sin dato",
    leyPositivo: "Saldo migratorio positivo",
    leyNegativo: "Saldo migratorio negativo",
    leyDudoso: "Signo indeterminado",
    leyInmigracion: "Inmigración",
    leyEmigracion: "Emigración",
    leyNeto: "Flujo neto entre dos jurisdicciones",
    leyBruto: "Flujo migratorio",
    // las tarjetas
    kMigrantes: (a, u) => `Migrantes interprovinciales, ${a} a ${u}`,
    kMigrantesSub: p => `personas que se mudaron de una provincia a otra: el ${p} de la población de 5 años y más`,
    kSinDecir: "No dijeron de qué provincia venían",
    kSinDecirSub: n => `${n} personas: el saldo migratorio se calcula sin ellas`,
    kMayor: "Mayor saldo migratorio positivo",
    kMayorSub: (s, llegan, van) => `${s}: llegaron ${llegan} personas y se fueron ${van}`,
    kFlujo: "Principal flujo migratorio",
    dePar: "de",
    aPar: "a",
    kFlujoSub: (v, vuelta) => `${v} personas. En sentido contrario, ${vuelta}`,
    kPoblacion: u => `Población en ${u}`,
    kPoblacionSub: (v, antes) => `${v} desde ${antes}`,
    kBajaron: antes => `Departamentos con menos habitantes que en ${antes}`,
    kBajaronSub: p => `Con los partidos y las comunas. Reúnen el ${p} de la población`,
    kMasQue: "Crecieron más que el país",
    kMasQueSub: p => `Reúnen el ${p} de la población`,
    kCrecio: "El que más creció",
    kCrecioSub: v => `${v}, entre los de 10.000 habitantes o más`,
    kViviendas: u => `Viviendas sin personas en ${u}`,
    kViviendasSub: p => `${p} de las viviendas particulares`,
    kMotivo: "El motivo más frecuente",
    kMotivoSub: p => `${p} de las viviendas sin personas`,
    kParte: motivo => motivo ? motivo + ": la mayor parte" : "La mayor parte",
    kParteSub: v => `${v}, entre los de 10.000 viviendas o más`,
    kCuarto: "Con un cuarto o más sin personas",
    kCuartoSub: "departamentos, partidos y comunas",
    // la lista del costado
    lado: {saldo: "Saldo migratorio por jurisdicción", llegan: "Inmigrantes interprovinciales por jurisdicción de destino", van: "Emigrantes interprovinciales por jurisdicción de origen"},
    ladoCada: ", por mil habitantes",
    ladoDep: a => `Departamentos de ${a}`,
    ladoComunas: "Comunas de CABA",
    ladoPartidos: "Partidos de Buenos Aires",
    ladoCrecieron: "Los que más crecieron, desde 10.000 habitantes",
    ladoTienen: "Los que más tienen, desde 10.000 viviendas",
    ladoBajaron: "Los que bajaron de población, desde 10.000 habitantes",
    // el informe
    fPar: (a, u) => `Flujo migratorio entre las dos jurisdicciones, ${a} a ${u}`,
    fIntercambio: "Saldo del intercambio",
    fTotal: "Flujo total, en los dos sentidos",
    fPartes: "Qué parte de cada flujo representa",
    fEmigrantes: (a, b) => `De los emigrantes de ${a}, fueron a ${b}`,
    fInmigrantes: (a, b) => `De los inmigrantes de ${a}, vinieron de ${b}`,
    fParNota: "Los porcentajes de inmigrantes cuentan solo a quienes dijeron de qué provincia venían.",
    fDudoso: "Saldo migratorio de signo indeterminado",
    fPositivo: "Saldo migratorio positivo",
    fNegativo: "Saldo migratorio negativo",
    fLlegan: "Inmigrantes",
    fVan: "Emigrantes",
    fSaldo: "Saldo migratorio",
    fTasa: "Tasa neta por mil habitantes",
    fOrigenes: "Principales orígenes de los inmigrantes",
    fDestinos: "Principales destinos de los emigrantes",
    fNota: (sin, ext, a) => `Además, ${sin} inmigrantes no declararon su jurisdicción de origen y ${ext} personas residían en el exterior en ${a}. La tasa es por mil habitantes de 5 años y más.`,
    fPoblacion: a => `Población en ${a}`,
    fNoExistia: "Sin dato aparte",
    fCambio: "Cambio",
    fSin: "Viviendas sin personas",
    fOtra: a => `Llegaron de otra provincia desde ${a}`,
    fExt: a => `Llegaron de otro país desde ${a}`,
    fJuntos: a => `El cambio es el de ${a} juntos: el censo anterior no los separa.`,
    fPorQue: "Por qué no había personas",
    fCuantos: (n, tipo) => `${n} ${TIPO[tipo]}`,
    fBajaron: "Bajaron de población",
    fSon: "Son",
    // los textos de abajo: x trae las cifras ya escritas
    frasePais: x => [`Entre ${x.a} y ${x.u}, ${x.total} personas se mudaron de una provincia a otra. Se cuentan las de 5 años y más, porque el censo pregunta dónde vivía cada persona cinco años antes. El ${x.sin} no dijo en qué provincia vivía antes.`,
      `El saldo migratorio de una provincia es la gente que llegó (inmigrantes) menos la que se fue (emigrantes). ${x.g1} tuvo el saldo más alto: llegaron ${x.g1v} personas más de las que se fueron. Le siguen ${x.gs}. ${x.q1} tuvo el más bajo: se fueron ${x.q1v} personas más de las que llegaron. Le siguen ${x.qs}.`,
      `En ${PALABRA[x.nDuda] || x.nDuda} jurisdicciones no se puede saber si el saldo migratorio es positivo o negativo: ${x.duda}. Su saldo cambia de signo según de dónde hayan venido quienes no dijeron su provincia.`,
      `El flujo más grande fue de ${x.o1} a ${x.d1}: ${x.v1} personas. En sentido contrario fueron ${x.vuelta}${x.inverso ? ", el segundo flujo más grande del país." : `. El segundo flujo más grande fue de ${x.o2} a ${x.d2}: ${x.v2} personas.`}`],
    nombreCifra: (n, v) => `${n} (${v})`,
    frasePar: x => [`Entre ${x.a} y ${x.u}, ${x.ida} personas se mudaron de ${x.A} a ${x.B} y ${x.vuelta} hicieron el camino inverso. ${x.neto}.`,
      `Los que llegaron a ${x.G} desde ${x.P} son el ${x.pG} de sus inmigrantes que dijeron de dónde venían. Para ${x.P}, los que se fueron a ${x.G} son el ${x.pP} de sus emigrantes.`],
    fraseProv: x => { const signo = x.positivo ? "positivo" : "negativo"; return [`Entre ${x.a} y ${x.u} llegaron a ${x.n} ${x.llegan} personas de otras provincias (inmigrantes) y se fueron ${x.van} (emigrantes). ${x.dudoso ? "Sin contar a quienes no dijeron de dónde venían, el saldo migratorio da" : "El saldo migratorio es"} ${signo}: ${x.positivo
      ? `llegaron ${x.dif} personas más de las que se fueron` : `se fueron ${x.dif} personas más de las que llegaron`}. Equivale a una tasa neta de ${x.tasa} por cada mil habitantes de 5 años y más.`,
      `La mayoría de los que llegaron vino de ${x.origenes}. Los que se fueron eligieron sobre todo ${x.destinos}.`,
      `Además llegaron ${x.sin} personas que no dijeron de qué provincia venían, el ${x.pSin} de los que llegaron. ${x.dudoso
        ? `Si se las reparte como al resto, el saldo pasa a ${x.repartido} y cambia de signo: por eso no se puede saber si el saldo de ${x.n} es positivo o negativo.`
        : `Aun si se las reparte como al resto, el saldo sigue siendo ${signo} (${x.repartido}).`} También llegaron ${x.ext} personas que vivían en otro país.`]; },
    // n es la jurisdicción, o nada para el país; baja, cuántos bajaron, y bajaron, ese número ya escrito
    frasePoblacion: x => `Entre los censos de ${x.antes} y ${x.u}, la población de ${x.n || "todo el país"} pasó de ${x.p10} a ${x.p22} habitantes (${x.cambio}). ${x.baja
      ? `${x.baja === 1 ? (x.tipo === "comunas" ? "Una" : "Uno") : mayus(PALABRA[x.baja] || x.bajaron)} de ${x.tipo === "comunas" ? "sus" : "los"} ${x.total} ${TIPO[x.tipo]} ${x.baja === 1 ? "tenía" : "tenían"} menos habitantes que doce años antes.`
      : `${x.tipo === "comunas" ? "Ninguna de las" : "Ninguno de los"} ${x.total} ${TIPO[x.tipo]} bajó de población.`}`,
    fraseVaciar: "Que un departamento tenga menos habitantes no quiere decir que se vaciaron sus casas. El cambio junta los nacimientos, las muertes y las mudanzas, y este dato no los separa.",
    fraseViviendas: x => `En el Censo ${x.u}, ${x.sin} de las ${x.viv} viviendas particulares ${x.n ? `de ${x.n}` : "del país"} no tenían personas presentes (${x.p}). Los motivos más frecuentes: ${x.motivos}.`,
    motivoCifra: (m, v) => `${m.toLowerCase()} (${v})`,
    fraseExtremos: x => `Hay más viviendas sin personas en los dos extremos: ${x.rBajo} en los ${x.nBajo} departamentos cuya población bajó ${x.corteBajo}% o más y ${x.rAlto} en los ${x.nAlto} que crecieron ${x.corteAlto}% o más, contra ${x.rMedio} en los demás. Son pocos departamentos. En los que más crecieron, el ${x.vAlto} de las viviendas sin personas son de vacaciones o fin de semana, y en los que más bajaron, el ${x.vBajo}.`,
    // las tablas
    matriz: (a, u) => `Personas de 5 años y más según la jurisdicción donde vivían en ${a}, en las filas, y donde vivían en ${u}, en las columnas`,
    matrizEsquina: "De / a",
    matrizCelda: (a, b, v) => `De ${a} a ${b}: ${v}`,
    tabla: (a, u) => `Las 24 jurisdicciones: mudanzas entre ${a} y ${u} y población`,
    columnas: {n: "Jurisdicción", llegan: "Inmigrantes", van: "Emigrantes", saldo: "Saldo migratorio", cada: "Tasa neta por mil", sin: "Inmigrantes sin origen declarado",
      rep: "Saldo con origen imputado", ext: "Residían en el exterior", p22: "Población", cambio: "Variación intercensal"},
    tablaTramos: (antes, u) => `Departamentos según cuánto cambió su población entre ${antes} y ${u}`,
    columnasTramos: ["Cambio de población", "Departamentos", "Población", "Parte del país", "Viviendas", "Sin personas", "De vacaciones"],
    todoElPais: "Todo el país",
    flujos: a => a ? `Principales flujos migratorios de ${a}` : "Principales flujos migratorios",
    flujoVuelta: (v, saldo) => `En sentido contrario: ${v}. Saldo: ${saldo}.`,
    mapaTit: {mudanzas: "Flujos migratorios entre jurisdicciones", poblacion: "Dónde creció y dónde bajó la población", viviendas: "Dónde hay viviendas sin personas"},
    mapaSub: {mudanzas: (a, u) => `Migrantes interprovinciales de 5 años y más, de ${a} a ${u}`, poblacion: (antes, u) => `Cambio entre los censos de ${antes} y ${u}, por departamento`,
      viviendas: (antes, u) => `Parte de las viviendas particulares, ${u}, por departamento`},
  };
  // el inglés (sitio/en/, docs/roadmap/INGLES.md): los mismos textos, con las mismas claves, en scripts/en/herramientas/mudanzas.js. dato() da el
  // nombre de una jurisdicción en el idioma de la página y RAIZ, el camino hasta datos/. Sin sus textos en inglés, H queda vacío y sale el aviso
  const H = document.documentElement.lang === "en" ? window.DATINA_HERR?.usar("mudanzas", ES) : {TX: ES, dato: s => s, RAIZ: ""};
  const raiz = document.getElementById("mu");
  if (!raiz) return;
  const $ = id => document.getElementById(id);
  if (!H) { raiz.setAttribute("aria-busy", "false"); $("mu-falla").hidden = false; $("mu-estado").textContent = ""; return; }
  const {TX, dato, RAIZ} = H, lista = TX.lista;
  if (document.documentElement.dataset.tema === "noche") raiz.querySelectorAll(".rt-ayuda").forEach(e => { e.textContent = e.textContent.replace(TX.ayudaDia, TX.ayudaNoche); });
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  // el mismo redondeo que el resto del sitio: mitad hacia arriba
  const dec = (v, n) => (Math.sign(v) * Math.round(Math.abs(v) * 10 ** n + 1e-9) / 10 ** n).toLocaleString(TX.idioma, {minimumFractionDigits: n, maximumFractionDigits: n});
  const num = v => Math.round(v).toLocaleString(TX.idioma), pct = v => dec(v, 1).replace(/[.,]0$/, "") + "%";
  const masMenos = (v, f) => (v > 0 ? "+" : v < 0 ? "−" : "") + f(Math.abs(v));
  const bandera = (c, t = "") => `<img class="mu-flag${t}" src="${RAIZ}datos/banderas/${c}.png" alt="" width="28" height="28" loading="lazy">`;
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  // dónde se apoya cada jurisdicción en el mapa, donde el centro del dibujo no sirve: CABA en su lugar, Buenos Aires y Tierra del Fuego en su tierra firme
  const LUGAR = {"02": [-58.42, -34.61], "06": [-60.4, -37.1], "94": [-67.6, -54.15], "30": [-59.2, -32.0], "82": [-60.9, -30.4], "22": [-60.6, -26.4], "34": [-59.9, -24.7]};
  const MOTIVO = TX.motivo;
  let D, geo, topo, vec, prov = {}, cods = [], M, deps = [], depDe = {};
  const E = {vista: "mudanzas", medida: "saldo", cada: false, motivo: "", p: "", dep: "", par: ""};
  const VISTAS = ["mudanzas", "poblacion", "viviendas"];
  const q = new URLSearchParams(location.search);
  if (VISTAS.includes(q.get("vista"))) E.vista = q.get("vista");

  const bajar = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); });
  // sin un mapa quedan las cifras, las listas y las tablas
  const mapas = Promise.all(["datos/provincias.geojson", "datos/departamentos.topo.json", "datos/vecinos.topo.json"].map(u => bajar(RAIZ + u))).catch(() => null);
  bajar(RAIZ + "datos/mudanzas.json").then(async d => {
    D = d;
    preparar();
    if (prov[q.get("provincia")]) E.p = q.get("provincia");
    else if (/^\d\d-\d\d$/.test(q.get("flujo") || "") && q.get("flujo").split("-").every(c => prov[c])) E.par = q.get("flujo");
    const m = await mapas;
    raiz.setAttribute("aria-busy", "false");
    $("mu-estado").textContent = TX.cargados;
    if (m && window.d3 && window.topojson) { [geo, topo, vec] = m; armarMapa(); } else { $("mu-sin-mapa").hidden = false; }
    E.p && svg ? elegir(E.p) : pintar();
  }).catch(() => { raiz.setAttribute("aria-busy", "false"); $("mu-falla").hidden = false; $("mu-estado").textContent = ""; });

  function preparar() {
    cods = D.prov.map(p => p[0]);
    M = Object.fromEntries(cods.map((o, i) => [o, Object.fromEntries(cods.map((c, j) => [c, D.m[i][j]]))]));
    for (const [c, nombre, viven, sinDecir, exterior, repartido, p10, p22] of D.prov) {
      const llegan = cods.reduce((s, o) => s + (o !== c ? M[o][c] : 0), 0), van = cods.reduce((s, x) => s + (x !== c ? M[c][x] : 0), 0);
      const saldo = llegan - van, n = dato(nombre);
      prov[c] = {c, n, corto: TX.corto(c, n), viven, sinDecir, exterior, repartido, p10, p22, llegan, van, saldo, dudoso: saldo * repartido <= 0,
        cambio: (p22 / p10 - 1) * 100};
    }
    deps = D.dep.map(([id, n, p10, p22, dif, cambio, juntos, viven, otra, ext, viv, sin, ...mot]) => ({id, n, prov: id.slice(0, 2), p10, p22, dif, cambio, juntos: juntos && dato(juntos), viven, otra,
      ext, viv, sin, mot: Object.fromEntries(D.motivos.map((k, i) => [k, mot[i]]))}));
    deps.forEach(d => { depDe[d.id] = d; });
  }
  const todas = () => cods.map(c => prov[c]);
  const suma = (a, f) => a.reduce((s, x) => s + f(x), 0);
  const conOrigen = () => suma(todas(), p => p.llegan), sinOrigen = () => suma(todas(), p => p.sinDecir);
  const valor = (p, k = E.medida) => k === "saldo" ? p.saldo : k === "llegan" ? p.llegan : p.van;
  const medido = p => E.cada ? valor(p) / p.viven * 1000 : valor(p);
  const fMed = v => E.medida === "saldo" ? masMenos(v, E.cada ? x => dec(x, 1) : num) : E.cada ? dec(v, 1) : num(v);
  const parteSin = d => (E.motivo ? d.mot[E.motivo] : d.sin) / d.viv * 100;
  // cómo se llaman los departamentos de cada jurisdicción
  const tipo = c => c === "02" ? "comunas" : c === "06" ? "partidos" : "departamentos";
  const nomDep = d => `${d.n}, ${prov[d.prov].corto}`;

  // ---- escalas de color
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const CORTES_POB = [-5, 0, 10, 20, 40], CORTES_VIV = [5, 10, 15, 25, 40];
  const clase = (v, cortes) => cortes.filter(c => v >= c).length;
  const colorPob = v => css(`--mu-pob-${clase(v, CORTES_POB) + 1}`), colorViv = v => css(`--mu-viv-${clase(v, CORTES_VIV) + 1}`);
  function colorProv(p) {
    const v = medido(p), max = Math.max(...todas().map(x => Math.abs(medido(x))));
    const t = Math.sqrt(Math.abs(v) / max);
    if (E.medida === "saldo") return p.dudoso ? "url(#mu-trama)" : v >= 0 ? d3.interpolateRgb(css("--mu-gana-claro"), css("--celeste"))(t) : d3.interpolateRgb(css("--mu-pierde-claro"), css("--mu-pierde"))(t);
    return E.medida === "llegan" ? d3.interpolateRgb(css("--mu-gana-claro"), css("--celeste"))(t) : d3.interpolateRgb(css("--mu-pierde-claro"), css("--mu-pierde"))(t);
  }

  // ---- los caminos que se dibujan
  function caminos() {
    const l = [];
    if (E.par) {
      const [a, b] = E.par.split("-");
      return [{o: a, d: b, v: M[a][b], t: "va"}, {o: b, d: a, v: M[b][a], t: "llega"}];
    }
    if (E.p) {
      for (const c of cods) {
        if (c === E.p) continue;
        if (E.medida !== "van" && M[c][E.p]) l.push({o: c, d: E.p, v: M[c][E.p], t: "llega"});
        if (E.medida !== "llegan" && M[E.p][c]) l.push({o: E.p, d: c, v: M[E.p][c], t: "va"});
      }
      const tope = E.medida === "saldo" ? 7 : 12;
      return ["llega", "va"].flatMap(t => l.filter(x => x.t === t).sort((a, b) => b.v - a.v).slice(0, tope));
    }
    cods.forEach((a, i) => cods.slice(i + 1).forEach(b => {
      if (E.medida === "saldo") {
        const n = M[a][b] - M[b][a];
        l.push(n >= 0 ? {o: a, d: b, v: n, t: "neto"} : {o: b, d: a, v: -n, t: "neto"});
      } else l.push({o: a, d: b, v: M[a][b], t: "bruto"}, {o: b, d: a, v: M[b][a], t: "bruto"});
    }));
    return l.sort((a, b) => b.v - a.v).slice(0, 30);
  }

  // ---- el mapa
  let svg, gZoom, zoom, proy, camino, ancho = 0, alto = 0, centro = {}, capas = {}, feats, depFeats, provFeats, malvinas;
  const islas = pol => d3.geoCentroid({type: "Polygon", coordinates: pol})[0] > -62;
  function armarMapa() {
    feats = geo.features;
    depFeats = topojson.feature(topo, topo.objects.departamentos).features;
    // las Malvinas son parte de Tierra del Fuego en el archivo: se dibujan aparte, sin mouse ni clic, como en la portada (decisión del autor). En las
    // mudanzas llevan el color de la provincia, y en las vistas por departamento, la trama: ahí no se pudo censar
    const tdf = feats.find(f => f.properties.codigo_indec === "94");
    malvinas = {type: "MultiPolygon", coordinates: tdf.geometry.coordinates.filter(islas)};
    provFeats = feats.map(f => f === tdf ? {...tdf, geometry: {type: "MultiPolygon", coordinates: tdf.geometry.coordinates.filter(p => !islas(p))}} : f);
    svg = d3.select("#mu-lienzo").append("svg").attr("role", "img").attr("aria-label", TX.mapa);
    const defs = svg.append("defs");
    const tr = defs.append("pattern").attr("id", "mu-trama").attr("width", 7).attr("height", 7).attr("patternUnits", "userSpaceOnUse").attr("patternTransform", "rotate(45)");
    tr.append("rect").attr("width", 7).attr("height", 7).attr("fill", css("--mu-trama-fondo"));
    tr.append("line").attr("y2", 7).attr("stroke", css("--mu-trama-linea")).attr("stroke-width", 2.4);
    defs.append("g").attr("id", "mu-degradados");
    defs.append("clipPath").attr("id", "mu-redondo").append("circle").attr("r", 10);
    gZoom = svg.append("g");
    ["vecinos", "provincias", "departamentos", "islas", "limites", "caminos", "nodos"].forEach(k => { capas[k] = gZoom.append("g").attr("class", "mu-c-" + k); });
    zoom = d3.zoom().scaleExtent([1, 14]).filter(ev => ev.type === "wheel" ? ev.ctrlKey : ev.type.startsWith("touch") ? ev.touches.length > 1 : !ev.button)
      .on("zoom", ev => { gZoom.attr("transform", ev.transform); escalar(ev.transform.k); });
    svg.call(zoom).on("dblclick.zoom", null).on("click", ev => { if (ev.target === svg.node() || ev.target.closest(".mu-c-vecinos")) { elegir(""); } });
    raiz.querySelectorAll("[data-z]").forEach(b => b.addEventListener("click", () => {
      if (b.dataset.z === "mas") svg.transition().duration(RM.matches ? 0 : 220).call(zoom.scaleBy, 1.7);
      if (b.dataset.z === "menos") svg.transition().duration(RM.matches ? 0 : 220).call(zoom.scaleBy, 1 / 1.7);
      if (b.dataset.z === "todo") svg.transition().duration(RM.matches ? 0 : 260).call(zoom.transform, d3.zoomIdentity);
    }));
    new ResizeObserver(() => { if (Math.abs($("mu-lienzo").clientWidth - ancho) > 2 || Math.abs($("mu-lienzo").clientHeight - alto) > 2) { medir(); dibujar(); } }).observe($("mu-lienzo"));
    medir();
  }
  let kActual = 1;
  function escalar(k) {
    kActual = k;
    capas.nodos.selectAll(".mu-nodo").attr("transform", d => `translate(${centro[d.c]}) scale(${1 / k})`);
  }
  function medir() {
    ancho = $("mu-lienzo").clientWidth; alto = $("mu-lienzo").clientHeight;
    if (!ancho || !alto) return;
    svg.attr("viewBox", `0 0 ${ancho} ${alto}`);
    const chico = ancho < 560;
    // en la computadora la ficha va a la izquierda del mapa: la Argentina queda en lo que sobra
    const x0 = chico ? 8 : ancho > 700 ? 318 : ancho * .25, x1 = ancho - (chico ? 8 : 56);
    const cont = {type: "FeatureCollection", features: feats};
    proy = d3.geoMercator().fitExtent([[x0, 20], [x1, alto - (chico ? 12 : 22)]], cont);
    camino = d3.geoPath(proy);
    const marco = d3.geoPath(d3.geoMercator().scale(proy.scale()).translate(proy.translate()).clipExtent([[-40, -40], [ancho + 40, alto + 40]]));
    centro = Object.fromEntries(feats.map(f => {
      const c = f.properties.codigo_indec;
      const partes = f.geometry.type === "MultiPolygon" ? f.geometry.coordinates.filter(p => !islas(p)) : null;
      return [c, proy(LUGAR[c] || d3.geoCentroid(partes && partes.length ? {type: "MultiPolygon", coordinates: partes} : f))];
    }));
    capas.vecinos.selectAll("path").data(topojson.feature(vec, vec.objects.vecinos).features).join("path").attr("d", marco);
    capas.provincias.selectAll("path").data(provFeats, f => f.properties.codigo_indec).join(en => en.append("path")
      .on("click", (ev, f) => elegir(f.properties.codigo_indec === E.p ? "" : f.properties.codigo_indec))
      .on("pointermove", (ev, f) => senalar(ev, f.properties.codigo_indec)).on("pointerleave", () => { $("mu-tip").hidden = true; foco(""); })).attr("d", camino);
    capas.islas.selectAll("path").data([malvinas]).join("path").attr("d", camino);
    capas.limites.selectAll("path").data([topojson.mesh(topo, topo.objects.departamentos, (a, b) => a.properties.prov !== b.properties.prov)]).join("path").attr("d", camino);
    capas.departamentos.selectAll("path").data(depFeats, f => f.properties.id).join(en => en.append("path")
      .on("click", (ev, f) => elegirDep(f.properties.id === E.dep ? "" : f.properties.id))
      .on("pointermove", (ev, f) => senalarDep(ev, f.properties.id)).on("pointerleave", () => { $("mu-tip").hidden = true; })).attr("d", camino);
  }
  const curva = (a, b) => {
    const [x1, y1] = centro[a], [x2, y2] = centro[b], dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1;
    const alza = Math.min(.24 * l, 90) + (l < 30 ? 12 : 0);
    return `M${x1},${y1}Q${(x1 + x2) / 2 - dy / l * alza},${(y1 + y2) / 2 + dx / l * alza} ${x2},${y2}`;
  };
  const colorCamino = t => css(t === "llega" ? "--mu-llega" : t === "va" ? "--mu-va" : "--mu-neutro");
  function dibujar() {
    if (!svg || !ancho) return;
    const mud = E.vista === "mudanzas";
    capas.provincias.style("display", mud ? null : "none");
    capas.departamentos.style("display", mud ? "none" : null);
    capas.islas.selectAll("path").style("fill", mud ? colorProv(prov["94"]) : "url(#mu-trama)").classed("lejos", mud && E.p && E.p !== "94");
    raiz.classList.toggle("mu-por-dep", !mud);
    if (mud) {
      capas.provincias.selectAll("path").style("fill", f => colorProv(prov[f.properties.codigo_indec]))
        .classed("elegida", f => f.properties.codigo_indec === E.p || (E.par && E.par.includes(f.properties.codigo_indec)))
        .classed("lejos", f => (E.p && f.properties.codigo_indec !== E.p) || (E.par && !E.par.split("-").includes(f.properties.codigo_indec)));
    } else {
      capas.departamentos.selectAll("path").style("fill", f => E.vista === "poblacion" ? colorPob(depDe[f.properties.id].cambio) : colorViv(parteSin(depDe[f.properties.id])))
        .classed("elegida", f => f.properties.id === E.dep).classed("lejos", f => E.p && f.properties.prov !== E.p);
      capas.departamentos.selectAll("path.elegida").raise();
    }
    const l = mud ? caminos().reverse() : [];
    const max = d3.max(l, x => x.v) || 1, grosor = d3.scaleSqrt([0, max], [0, ancho < 560 ? 7 : 10]);
    d3.select("#mu-degradados").selectAll("linearGradient").data(l).join("linearGradient").attr("id", (x, i) => "mu-g" + i).attr("gradientUnits", "userSpaceOnUse")
      .attr("x1", x => centro[x.o][0]).attr("y1", x => centro[x.o][1]).attr("x2", x => centro[x.d][0]).attr("y2", x => centro[x.d][1])
      .html(x => `<stop offset="0" stop-color="${colorCamino(x.t)}" stop-opacity=".12"/><stop offset="1" stop-color="${colorCamino(x.t)}" stop-opacity=".92"/>`);
    capas.caminos.selectAll("g").data(l, x => x.o + x.d + x.t).join(en => {
      const g = en.append("g");
      g.append("path").attr("class", "linea");
      g.append("path").attr("class", "toque").on("pointermove", (ev, x) => cartel(ev, cartelPar(x.o, x.d) + `<em>${TX.tocaLinea}</em>`))
        .on("pointerleave", () => { $("mu-tip").hidden = true; }).on("click", (ev, x) => { ev.stopPropagation(); $("mu-tip").hidden = true; elegirPar(x.o, x.d); });
      return g;
    }).order().each(function (x, i) {
      d3.select(this).select(".linea").attr("d", curva(x.o, x.d)).attr("stroke", `url(#mu-g${i})`).attr("stroke-width", Math.max(1.2, grosor(x.v)));
      d3.select(this).select(".toque").attr("d", curva(x.o, x.d));
    });
    // los nodos: la bandera de cada jurisdicción, con su nombre donde entra
    const nodos = mud ? todas() : [];
    const sel = capas.nodos.selectAll("g.mu-nodo").data(nodos, d => d.c).join(en => {
      const g = en.append("g").attr("class", "mu-nodo");
      g.append("circle").attr("class", "aro").attr("r", 11.5);
      g.append("image").attr("href", d => `${RAIZ}datos/banderas/${d.c}.png`).attr("x", -16).attr("y", -10).attr("width", 32).attr("height", 20).attr("preserveAspectRatio", "xMidYMid slice")
        .attr("clip-path", "url(#mu-redondo)");
      g.append("text").attr("class", "n");
      g.append("text").attr("class", "v");
      g.on("click", (ev, d) => { ev.stopPropagation(); elegir(d.c === E.p ? "" : d.c); }).on("pointermove", (ev, d) => senalar(ev, d.c)).on("pointerleave", () => { $("mu-tip").hidden = true; foco(""); });
      return g;
    });
    const enCamino = new Set(l.flatMap(x => [x.o, x.d]));
    sel.classed("lejos", d => (E.p || E.par) && !enCamino.has(d.c) && d.c !== E.p).classed("elegida", d => d.c === E.p || enCamino.has(d.c) && !!E.par);
    const chico = ancho < 560, izq = new Set(["58", "50", "70", "26", "78", "46", "10", "38"]);
    const ver = d => !chico || d.c === E.p || (E.par && enCamino.has(d.c)) || (!E.p && Math.abs(medido(d)) >= todas().map(x => Math.abs(medido(x))).sort((a, b) => b - a)[5]);
    sel.select(".n").text(d => ver(d) ? d.corto : "").attr("x", d => izq.has(d.c) ? -15 : 15).attr("y", -1).attr("text-anchor", d => izq.has(d.c) ? "end" : "start");
    sel.select(".v").text(d => ver(d) ? (E.p && d.c !== E.p ? "" : fMed(medido(d))) : "").attr("x", d => izq.has(d.c) ? -15 : 15).attr("y", 11).attr("text-anchor", d => izq.has(d.c) ? "end" : "start")
      .attr("class", d => "v" + (E.medida !== "saldo" ? "" : d.dudoso ? " duda" : d.saldo > 0 ? " gana" : " pierde"));
    sel.filter(ver).raise();
    sel.filter(d => d.c === E.p).raise();
    escalar(kActual);
    inserto();
  }
  // el recuadro de CABA y el Gran Buenos Aires, que en el mapa del país son un punto
  const GBA = new Set(["06028", "06035", "06091", "06260", "06270", "06274", "06371", "06408", "06410", "06412", "06427", "06434", "06490", "06515", "06539", "06560", "06568", "06658",
    "06749", "06756", "06760", "06805", "06840", "06861"]);
  function inserto() {
    const caja = $("mu-inserto");
    caja.hidden = E.vista === "mudanzas" || ancho < 720 || (E.p && E.p !== "02" && E.p !== "06");
    if (caja.hidden) return;
    const f = depFeats.filter(x => x.properties.prov === "02" || x.properties.prov === "06"), w = 220, h = 190;
    const p = d3.geoMercator().fitExtent([[6, 6], [w - 6, h - 6]], {type: "FeatureCollection", features: depFeats.filter(x => x.properties.prov === "02" || (GBA.has(x.properties.id) && !["06805", "06270", "06274", "06560"].includes(x.properties.id)))});
    const pa = d3.geoPath(d3.geoMercator().scale(p.scale()).translate(p.translate()).clipExtent([[0, 0], [w, h]]));
    const s = d3.select("#mu-inserto-svg").attr("viewBox", `0 0 ${w} ${h}`);
    s.selectAll("path").data(f, x => x.properties.id).join(en => en.append("path").on("click", (ev, x) => elegirDep(x.properties.id)).on("pointermove", (ev, x) => senalarDep(ev, x.properties.id))
      .on("pointerleave", () => { $("mu-tip").hidden = true; })).attr("d", pa)
      .style("fill", x => E.vista === "poblacion" ? colorPob(depDe[x.properties.id].cambio) : colorViv(parteSin(depDe[x.properties.id]))).classed("elegida", x => x.properties.id === E.dep);
  }
  function cartel(ev, html) {
    if (ev.pointerType === "touch") return;
    const t = $("mu-tip"), r = $("mu-mapa").getBoundingClientRect();
    t.innerHTML = html; t.hidden = false;
    const x = ev.clientX - r.left, y = ev.clientY - r.top;
    t.style.left = Math.min(Math.max(8, x + 16 + t.offsetWidth > r.width ? x - t.offsetWidth - 14 : x + 16), r.width - t.offsetWidth - 8) + "px";
    t.style.top = Math.min(Math.max(8, y - 20), r.height - t.offsetHeight - 8) + "px";
  }
  function foco(c) { capas.nodos.selectAll(".mu-nodo").classed("foco", d => d.c === c); }
  function senalar(ev, c) {
    const p = prov[c]; foco(c);
    cartel(ev, `<strong>${bandera(c)}${esc(p.n)}</strong><span>${TX.cInmigrantes} <b>${num(p.llegan)}</b></span><span>${TX.cEmigrantes} <b>${num(p.van)}</b></span>` +
      `<span>${TX.cSaldo} <b>${masMenos(p.saldo, num)}</b>${p.dudoso ? TX.cDudoso : ""}</span>`);
  }
  // un par de jurisdicciones: cuántas personas fueron en cada sentido y el flujo neto, hacia cuál
  const neto = (a, b) => {
    const n = M[a][b] - M[b][a], [x, y] = n > 0 ? [b, a] : [a, b];
    return n === 0 ? TX.netoIgual : TX.neto(prov[x].n, num(Math.abs(n)), prov[y].n);
  };
  const saldoPar = (a, b) => { const n = M[a][b] - M[b][a]; return n === 0 ? "0" : TX.saldoPara(masMenos(Math.abs(n), num), prov[n > 0 ? b : a].n); };
  const cartelPar = (a, b) => `<strong>${TX.par(bandera(a) + esc(prov[a].n), bandera(b) + esc(prov[b].n))}</strong>` +
    [[a, b], [b, a]].map(([x, y]) => `<span>${TX.deA(esc(prov[x].n), esc(prov[y].n))}: ${TX.cPersonas(`<b>${num(M[x][y])}</b>`)}</span>`).join("") + `<span>${esc(neto(a, b))}</span>`;
  function senalarDep(ev, id) {
    const d = depDe[id];
    cartel(ev, E.vista === "poblacion"
      ? `<strong>${esc(nomDep(d))}</strong><span>${TX.cCambio(`<b>${masMenos(d.cambio, pct)}</b>`, D.censo_antes, D.anio, esc(d.juntos))}</span><span>${TX.cHabitantes(num(d.p22), D.anio)}</span>`
      : `<strong>${esc(nomDep(d))}</strong><span>${TX.cViviendas(`<b>${pct(parteSin(d))}</b>`, E.motivo ? esc(MOTIVO[E.motivo]) : "")}</span><span>${TX.de(num(E.motivo ? d.mot[E.motivo] : d.sin), num(d.viv))}</span>`);
  }

  // ---- elegir
  function enlace() {
    const u = new URLSearchParams(location.search);
    E.vista === "mudanzas" ? u.delete("vista") : u.set("vista", E.vista);
    E.p ? u.set("provincia", E.p) : u.delete("provincia");
    E.par ? u.set("flujo", E.par) : u.delete("flujo");
    history.replaceState(null, "", location.pathname + (u.size ? "?" + u : "") + location.hash);
  }
  function elegirPar(a, b) {
    E.par = a && b ? `${a}-${b}` : ""; E.p = ""; E.dep = "";
    $("mu-prov").value = "";
    if (svg) svg.transition().duration(RM.matches ? 0 : 280).call(zoom.transform, d3.zoomIdentity);
    pintar();
  }
  function elegir(c) {
    E.p = c; E.dep = ""; E.par = "";
    $("mu-prov").value = c;
    if (svg) {
      const f = c && feats.find(x => x.properties.codigo_indec === c);
      let t = d3.zoomIdentity;
      if (f && E.vista !== "mudanzas") {
        const g = c === "94" ? {type: "MultiPolygon", coordinates: f.geometry.coordinates.filter(p => !islas(p))} : f;
        const [[a, b], [x, y]] = camino.bounds(g), chico = ancho < 560;
        const disp = chico ? ancho : ancho - 320, k = Math.min(12, .86 / Math.max((x - a) / disp, (y - b) / alto));
        t = d3.zoomIdentity.translate((chico ? 0 : 310) + disp / 2 - k * (a + x) / 2, alto / 2 - k * (b + y) / 2).scale(k);
      }
      svg.transition().duration(RM.matches ? 0 : 280).call(zoom.transform, t);
    }
    pintar();
  }
  function elegirDep(id) { E.dep = id; if (id) { E.p = E.p || ""; } pintar(); }

  // ---- textos, tarjetas y tablas
  const kpi = (t, cifra, sub, clase = "") => `<div class="rt-kpi${clase}"><p class="rt-k-tit">${t}</p>${cifra}<p class="rt-k-sub">${sub}</p></div>`;
  const cifra = s => `<p class="rt-k-cifra">${s}</p>`;
  const conBandera = (c, s) => `<p class="rt-k-cifra rt-k-txt">${bandera(c)}${esc(s)}</p>`;
  const origenes = c => cods.filter(o => o !== c).map(o => ({c: o, v: M[o][c]})).sort((a, b) => b.v - a.v);
  const destinos = c => cods.filter(o => o !== c).map(o => ({c: o, v: M[c][o]})).sort((a, b) => b.v - a.v);
  const pares = () => cods.flatMap(o => cods.filter(d => d !== o).map(d => ({o, d, v: M[o][d]}))).sort((a, b) => b.v - a.v);
  const tramos = () => {
    return TX.tramos(CORTES_POB).map((n, i) => ({n, i, l: deps.filter(d => clase(d.cambio, CORTES_POB) === i)}));
  };
  function pintarKpis() {
    const el = $("mu-kpis"), T = todas();
    if (E.vista === "mudanzas") {
      const co = conOrigen(), so = sinOrigen(), par = pares()[0], mejor = [...T].filter(p => !p.dudoso).sort((a, b) => b.saldo - a.saldo)[0];
      el.innerHTML = kpi(TX.kMigrantes(D.desde, D.anio), cifra(num(co + so)), TX.kMigrantesSub(pct((co + so) / suma(T, p => p.viven) * 100))) +
        kpi(TX.kSinDecir, cifra(pct(so / (co + so) * 100)), TX.kSinDecirSub(num(so))) +
        kpi(TX.kMayor, conBandera(mejor.c, mejor.n), TX.kMayorSub(masMenos(mejor.saldo, num), num(mejor.llegan), num(mejor.van))) +
        kpi(TX.kFlujo, `<p class="rt-k-cifra rt-k-txt mu-k-par"><span class="mu-a">${TX.dePar}</span> ${bandera(par.o)}${esc(prov[par.o].corto)} <span class="mu-a">${TX.aPar}</span> ${bandera(par.d)}${esc(prov[par.d].corto)}</p>`,
          TX.kFlujoSub(num(par.v), num(M[par.d][par.o])));
    } else if (E.vista === "poblacion") {
      const p10 = suma(T, p => p.p10), p22 = suma(T, p => p.p22), baja = deps.filter(d => d.cambio < 0), masQue = deps.filter(d => d.cambio > (p22 / p10 - 1) * 100);
      const g = [...deps].filter(d => d.p22 >= 1e4).sort((a, b) => b.cambio - a.cambio)[0];
      el.innerHTML = kpi(TX.kPoblacion(D.anio), cifra(TX.millones(dec(p22 / 1e6, 1))), TX.kPoblacionSub(masMenos((p22 / p10 - 1) * 100, pct), D.censo_antes)) +
        kpi(TX.kBajaron(D.censo_antes), cifra(TX.de(baja.length, deps.length)), TX.kBajaronSub(pct(suma(baja, d => d.p22) / p22 * 100))) +
        kpi(TX.kMasQue, cifra(TX.de(masQue.length, deps.length)), TX.kMasQueSub(pct(suma(masQue, d => d.p22) / p22 * 100))) +
        kpi(TX.kCrecio, `<p class="rt-k-cifra rt-k-txt">${bandera(g.prov)}${esc(g.n)}</p>`, TX.kCrecioSub(masMenos(g.cambio, pct)));
    } else {
      const v = suma(deps, d => d.viv), s = suma(deps, d => d.sin), mot = D.motivos.map(k => ({k, v: suma(deps, d => d.mot[k])})).sort((a, b) => b.v - a.v)[0];
      const top = [...deps].filter(d => d.viv >= 1e4).sort((a, b) => parteSin(b) - parteSin(a))[0], muchas = deps.filter(d => d.sin / d.viv >= .25);
      el.innerHTML = kpi(TX.kViviendas(D.anio), cifra(TX.millones(dec(s / 1e6, 1))), TX.kViviendasSub(pct(s / v * 100))) +
        kpi(TX.kMotivo, `<p class="rt-k-cifra rt-k-txt">${MOTIVO[mot.k]}</p>`, TX.kMotivoSub(pct(mot.v / s * 100))) +
        kpi(TX.kParte(E.motivo && MOTIVO[E.motivo]), `<p class="rt-k-cifra rt-k-txt">${bandera(top.prov)}${esc(top.n)}</p>`, TX.kParteSub(pct(parteSin(top)))) +
        kpi(TX.kCuarto, cifra(TX.de(muchas.length, deps.length)), TX.kCuartoSub);
    }
  }
  function barraDoble(v, max) {
    const w = Math.abs(v) / max * 50;
    return `<span class="mu-doble" aria-hidden="true"><i class="${v >= 0 ? "g" : "p"}" style="${v >= 0 ? "left:50%" : `right:50%`};width:${w}%"></i></span>`;
  }
  function pintarLado() {
    const ol = $("mu-lado-lista"), tit = $("mu-lado-tit");
    if (E.vista === "mudanzas") {
      tit.textContent = TX.lado[E.medida] + (E.cada ? TX.ladoCada : "");
      const l = todas().sort((a, b) => medido(b) - medido(a)), max = Math.max(...l.map(p => Math.abs(medido(p))));
      ol.innerHTML = l.map(p => `<li><button type="button" data-p="${p.c}" aria-pressed="${p.c === E.p}">${bandera(p.c)}<span class="rt-b-n">${esc(p.n)}</span><span class="rt-b-x">${fMed(medido(p))}</span>${
        E.medida === "saldo" ? barraDoble(medido(p), max).replace("mu-doble", "mu-doble" + (p.dudoso ? " duda" : "")) : `<span class="rt-b-barra mu-b-${E.medida}"><i style="width:${medido(p) / max * 100}%"></i></span>`}</button></li>`).join("");
    } else {
      const pob = E.vista === "poblacion", min = pob ? 1e4 : 1e4, f = pob ? d => d.cambio : parteSin;
      const l = deps.filter(d => (!E.p || d.prov === E.p) && (pob ? d.p22 : d.viv) >= (E.p ? 0 : min) && !(pob && ["06466", "94011"].includes(d.id))).sort((a, b) => f(b) - f(a));
      const sup = E.p ? l : l.slice(0, pob ? 15 : 22), max = Math.max(...sup.map(d => Math.abs(f(d))));
      tit.textContent = E.p ? TX.ladoDep(prov[E.p].n) : pob ? TX.ladoCrecieron : TX.ladoTienen;
      if (E.p === "02") tit.textContent = TX.ladoComunas;
      if (E.p === "06") tit.textContent = TX.ladoPartidos;
      const fila = d => `<li><button type="button" data-dep="${d.id}" aria-pressed="${d.id === E.dep}"${E.p ? ' class="sin-bandera"' : ""}>${E.p ? "" : bandera(d.prov)}<span class="rt-b-n">${esc((pob && d.juntos ? d.juntos : d.n) + (E.p ? "" : `, ${prov[d.prov].corto}`))}</span><span class="rt-b-x">${
        pob ? masMenos(d.cambio, pct) : pct(f(d))}</span>${pob ? barraDoble(d.cambio, Math.max(max, 1)) : `<span class="rt-b-barra"><i style="width:${f(d) / max * 100}%"></i></span>`}</button></li>`;
      const baja = pob && !E.p ? l.filter(d => d.cambio < 0).reverse() : [];
      ol.innerHTML = sup.map(fila).join("") + (baja.length ? `<li class="mu-corte">${TX.ladoBajaron}</li>` + baja.map(fila).join("") : "");
    }
  }
  function pintarFicha() {
    const el = $("mu-ficha"), c = $("mu-ficha-cuerpo");
    el.hidden = !(E.p || (E.par && E.vista === "mudanzas") || (E.dep && E.vista !== "mudanzas"));
    if (el.hidden) return;
    const fila = (x, t) => `<li><span>${bandera(x.c)}${esc(prov[x.c].n)}</span><b>${num(x.v)}</b><small>${pct(x.v / t * 100)}</small></li>`;
    if (E.vista === "mudanzas" && E.par) {
      const [a, b] = E.par.split("-"), A = prov[a], B = prov[b], parte = (t, v, de) => `<li><span>${t}</span><small>${pct(v / de * 100)}</small></li>`;
      c.innerHTML = `<div class="rt-f-cab mu-f-cab-par">${bandera(a)}${bandera(b)}<div><h3 id="mu-ficha-tit">${TX.par(esc(A.n), esc(B.n))}</h3><p>${TX.fPar(D.desde, D.anio)}</p></div></div>
        <dl class="rt-f-datos mu-f-par"><div><dt>${TX.deA(esc(A.n), esc(B.n))}</dt><dd class="mu-t-va">${TX.cPersonas(num(M[a][b]))}</dd></div><div><dt>${TX.deA(esc(B.n), esc(A.n))}</dt><dd class="mu-t-llega">${TX.cPersonas(num(M[b][a]))}</dd></div>
        <div><dt>${TX.fIntercambio}</dt><dd>${esc(saldoPar(a, b))}</dd></div><div><dt>${TX.fTotal}</dt><dd>${TX.cPersonas(num(M[a][b] + M[b][a]))}</dd></div></dl>
        <h4>${TX.fPartes}</h4><ul class="rt-f-lista mu-f-partes">
          ${parte(TX.fEmigrantes(esc(A.n), esc(B.n)), M[a][b], A.van)}${parte(TX.fInmigrantes(esc(B.n), esc(A.n)), M[a][b], B.llegan)}
          ${parte(TX.fEmigrantes(esc(B.n), esc(A.n)), M[b][a], B.van)}${parte(TX.fInmigrantes(esc(A.n), esc(B.n)), M[b][a], A.llegan)}</ul>
        <p class="mu-f-nota">${TX.fParNota}</p>`;
    } else if (E.vista === "mudanzas") {
      const p = prov[E.p];
      c.innerHTML = `<div class="rt-f-cab">${bandera(p.c)}<div><h3 id="mu-ficha-tit">${esc(p.n)}</h3><p>${p.dudoso ? TX.fDudoso : p.saldo > 0 ? TX.fPositivo : TX.fNegativo}</p></div></div>
        <dl class="rt-f-datos"><div><dt>${TX.fLlegan}</dt><dd class="mu-t-llega">${num(p.llegan)}</dd></div><div><dt>${TX.fVan}</dt><dd class="mu-t-va">${num(p.van)}</dd></div>
        <div><dt>${TX.fSaldo}</dt><dd>${masMenos(p.saldo, num)}</dd></div><div><dt>${TX.fTasa}</dt><dd>${masMenos(p.saldo / p.viven * 1000, x => dec(x, 1))}</dd></div></dl>
        <h4>${TX.fOrigenes}</h4><ul class="rt-f-lista">${origenes(E.p).slice(0, 4).map(x => fila(x, p.llegan)).join("")}</ul>
        <h4>${TX.fDestinos}</h4><ul class="rt-f-lista">${destinos(E.p).slice(0, 4).map(x => fila(x, p.van)).join("")}</ul>
        <p class="mu-f-nota">${TX.fNota(num(p.sinDecir), num(p.exterior), D.desde)}</p>`;
    } else if (E.dep) {
      const d = depDe[E.dep], mot = D.motivos.map(k => ({k, v: d.mot[k]})).sort((a, b) => b.v - a.v);
      c.innerHTML = `<div class="rt-f-cab">${bandera(d.prov)}<div><h3 id="mu-ficha-tit">${esc(d.n)}</h3><p>${esc(prov[d.prov].n)}</p></div></div>
        <dl class="rt-f-datos"><div><dt>${TX.fPoblacion(D.censo_antes)}</dt><dd>${d.p10 == null ? TX.fNoExistia : num(d.p10)}</dd></div><div><dt>${TX.fPoblacion(D.anio)}</dt><dd>${num(d.p22)}</dd></div>
        <div><dt>${TX.fCambio}</dt><dd>${masMenos(d.cambio, pct)}</dd></div><div><dt>${TX.fSin}</dt><dd>${pct(d.sin / d.viv * 100)}</dd></div>
        <div><dt>${TX.fOtra(D.desde)}</dt><dd>${num(d.otra)}</dd></div><div><dt>${TX.fExt(D.desde)}</dt><dd>${num(d.ext)}</dd></div></dl>
        ${d.juntos ? `<p class="mu-f-nota">${TX.fJuntos(esc(d.juntos))}</p>` : ""}
        <h4>${TX.fPorQue}</h4><ul class="rt-f-lista">${mot.filter(x => x.v).map(x => `<li><span>${MOTIVO[x.k]}</span><b>${num(x.v)}</b><small>${pct(x.v / d.sin * 100)}</small></li>`).join("")}</ul>`;
    } else {
      const p = prov[E.p], l = deps.filter(d => d.prov === E.p), baja = l.filter(d => d.cambio < 0), viv = suma(l, d => d.viv), sin = suma(l, d => d.sin);
      const mot = D.motivos.map(k => ({k, v: suma(l, d => d.mot[k])})).sort((a, b) => b.v - a.v);
      c.innerHTML = `<div class="rt-f-cab">${bandera(p.c)}<div><h3 id="mu-ficha-tit">${esc(p.n)}</h3><p>${TX.fCuantos(l.length, tipo(E.p))}</p></div></div>
        <dl class="rt-f-datos"><div><dt>${TX.fPoblacion(D.censo_antes)}</dt><dd>${num(p.p10)}</dd></div><div><dt>${TX.fPoblacion(D.anio)}</dt><dd>${num(p.p22)}</dd></div>
        <div><dt>${TX.fCambio}</dt><dd>${masMenos(p.cambio, pct)}</dd></div><div><dt>${TX.fBajaron}</dt><dd>${TX.de(baja.length, l.length)}</dd></div>
        <div><dt>${TX.fSin}</dt><dd>${pct(sin / viv * 100)}</dd></div><div><dt>${TX.fSon}</dt><dd>${num(sin)}</dd></div></dl>
        <h4>${TX.fPorQue}</h4><ul class="rt-f-lista">${mot.map(x => `<li><span>${MOTIVO[x.k]}</span><b>${num(x.v)}</b><small>${pct(x.v / sin * 100)}</small></li>`).join("")}</ul>`;
    }
  }
  function pintarLeyenda() {
    const el = $("mu-leyenda"), caja = (c, t) => `<span><i style="background:${c}"></i>${t}</span>`;
    if (E.vista === "mudanzas") {
      const linea = (c, t) => `<span><i class="mu-ley-linea" style="--c:var(${c})"></i>${t}</span>`;
      el.innerHTML = (E.medida === "saldo" ? caja("var(--celeste)", TX.leyPositivo) + caja("var(--mu-pierde)", TX.leyNegativo) + `<span><i class="mu-ley-trama"></i>${TX.leyDudoso}</span>` : "") +
        (E.par ? linea("--mu-va", TX.deA(prov[E.par.slice(0, 2)].corto, prov[E.par.slice(3)].corto)) + linea("--mu-llega", TX.deA(prov[E.par.slice(3)].corto, prov[E.par.slice(0, 2)].corto))
          : E.p ? (E.medida !== "van" ? linea("--mu-llega", TX.leyInmigracion) : "") + (E.medida !== "llegan" ? linea("--mu-va", TX.leyEmigracion) : "")
          : linea("--mu-neutro", E.medida === "saldo" ? TX.leyNeto : TX.leyBruto));
    } else {
      const pob = E.vista === "poblacion", c = pob ? CORTES_POB : CORTES_VIV, pre = pob ? "--mu-pob-" : "--mu-viv-";
      const s = v => pob ? masMenos(v, x => dec(x, 0)) : dec(v, 0);
      el.innerHTML = d3range(6).map(i => caja(`var(${pre}${i + 1})`, i === 0 ? TX.leyMenos(s(c[0])) : i === 5 ? TX.leyMas(s(c[4])) : TX.leyEntre(s(c[i - 1]), s(c[i])))).join("") + `<span><i class="mu-ley-trama"></i>${TX.leySinDato}</span>`;
    }
  }
  const d3range = n => Array.from({length: n}, (_, i) => i);
  function pintarFrase() {
    const T = todas(), co = conOrigen(), so = sinOrigen(), gana = T.filter(p => !p.dudoso && p.saldo > 0).sort((a, b) => b.saldo - a.saldo), pierde = T.filter(p => !p.dudoso && p.saldo < 0).sort((a, b) => a.saldo - b.saldo),
      duda = T.filter(p => p.dudoso);
    let s = [];
    if (E.vista === "mudanzas" && !E.p && !E.par) {
      const [p1, p2] = pares(), inverso = p2.o === p1.d && p2.d === p1.o, [g1, ...gs] = gana.slice(0, 3), [q1, ...qs] = pierde.slice(0, 3);
      const conCifra = l => lista(l.map(p => TX.nombreCifra(p.n, masMenos(p.saldo, num))));
      s = TX.frasePais({a: D.desde, u: D.anio, total: num(co + so), sin: pct(so / (co + so) * 100), g1: g1.n, g1v: num(g1.saldo), gs: conCifra(gs), q1: q1.n, q1v: num(-q1.saldo), qs: conCifra(qs),
        nDuda: duda.length, duda: lista(duda.map(p => p.n).sort((a, b) => a.localeCompare(b, "es"))), o1: prov[p1.o].n, d1: prov[p1.d].n, v1: num(p1.v), vuelta: num(M[p1.d][p1.o]), inverso,
        o2: prov[p2.o].n, d2: prov[p2.d].n, v2: num(p2.v)});
    } else if (E.vista === "mudanzas" && E.par) {
      const [a, b] = E.par.split("-"), A = prov[a], B = prov[b], n = M[a][b] - M[b][a], [G, P] = n >= 0 ? [B, A] : [A, B], [g, pc] = n >= 0 ? [b, a] : [a, b];
      s = TX.frasePar({a: D.desde, u: D.anio, ida: num(M[a][b]), vuelta: num(M[b][a]), A: A.n, B: B.n, neto: neto(a, b), G: G.n, P: P.n, pG: pct(M[pc][g] / G.llegan * 100), pP: pct(M[pc][g] / P.van * 100)});
    } else if (E.vista === "mudanzas") {
      const p = prov[E.p], o = origenes(E.p), d = destinos(E.p), partes = (l, t) => lista(l.slice(0, 3).map(x => TX.nombreCifra(prov[x.c].n, pct(x.v / t * 100))));
      s = TX.fraseProv({a: D.desde, u: D.anio, n: p.n, llegan: num(p.llegan), van: num(p.van), positivo: p.saldo >= 0, dif: num(Math.abs(p.saldo)), tasa: masMenos(p.saldo / p.viven * 1000, x => dec(x, 1)),
        origenes: partes(o, p.llegan), destinos: partes(d, p.van), sin: num(p.sinDecir), pSin: pct(p.sinDecir / (p.sinDecir + p.llegan) * 100), dudoso: p.dudoso, repartido: masMenos(p.repartido, num), ext: num(p.exterior)});
    } else if (E.vista === "poblacion") {
      const l = E.p ? deps.filter(d => d.prov === E.p) : deps;
      const p10 = E.p ? prov[E.p].p10 : suma(T, p => p.p10), p22 = E.p ? prov[E.p].p22 : suma(T, p => p.p22), baja = l.filter(d => d.cambio < 0).sort((a, b) => a.cambio - b.cambio);
      s = [TX.frasePoblacion({antes: D.censo_antes, u: D.anio, n: E.p && prov[E.p].n, p10: num(p10), p22: num(p22), cambio: masMenos((p22 / p10 - 1) * 100, pct), baja: baja.length, bajaron: num(baja.length),
        total: l.length, tipo: tipo(E.p)})];
      if (!E.p) s.push(TX.fraseVaciar);
    } else {
      const l = E.p ? deps.filter(d => d.prov === E.p) : deps, v = suma(l, d => d.viv), sin = suma(l, d => d.sin), mot = D.motivos.map(k => ({k, v: suma(l, d => d.mot[k])})).sort((a, b) => b.v - a.v);
      s = [TX.fraseViviendas({u: D.anio, n: E.p && prov[E.p].n, sin: num(sin), viv: num(v), p: pct(sin / v * 100), motivos: lista(mot.slice(0, 3).map(x => TX.motivoCifra(MOTIVO[x.k], pct(x.v / sin * 100))))})];
      if (!E.p) {
        const t = tramos(), alto = t[5].l, bajo = t[0].l, medio = t.slice(1, 5).flatMap(x => x.l), r = a => pct(suma(a, d => d.sin) / suma(a, d => d.viv) * 100);
        const temporal = a => pct(suma(a, d => d.mot.uso_temporal) / suma(a, d => d.sin) * 100);
        s.push(TX.fraseExtremos({rBajo: r(bajo), nBajo: bajo.length, corteBajo: -CORTES_POB[0], rAlto: r(alto), nAlto: alto.length, corteAlto: CORTES_POB[4], rMedio: r(medio), vAlto: temporal(alto), vBajo: temporal(bajo)}));
      }
    }
    $("mu-frase").innerHTML = s.map(x => `<p>${esc(x)}</p>`).join("");
  }
  function pintarMatriz() {
    const max = Math.sqrt(Math.max(...pares().map(x => x.v)));
    const orden = [...cods].sort((a, b) => prov[a].n.localeCompare(prov[b].n, "es"));
    $("mu-matriz").innerHTML = `<caption class="solo-lector">${TX.matriz(D.desde, D.anio)}</caption>
      <thead><tr><th scope="col">${TX.matrizEsquina}</th>${orden.map(c => `<th scope="col" class="${c === E.p ? "marca" : ""}"><span>${esc(prov[c].corto)}</span></th>`).join("")}</tr></thead>
      <tbody>${orden.map(o => `<tr class="${o === E.p ? "marca" : ""}"><th scope="row">${esc(prov[o].corto)}</th>${orden.map(d => o === d ? `<td class="yo">·</td>`
        : `<td class="${d === E.p ? "marca" : ""}" style="--t:${(Math.sqrt(M[o][d]) / max * 100).toFixed(1)}%"${Math.sqrt(M[o][d]) / max > .62 ? ' data-f=""' : ""} title="${TX.matrizCelda(esc(prov[o].n), esc(prov[d].n), num(M[o][d]))}">${num(M[o][d])}</td>`).join("")}</tr>`).join("")}</tbody>`;
  }
  let orden = {k: "saldo", sube: false};
  const COLS = [["n", TX.columnas.n, p => p.n, x => esc(x)], ["llegan", TX.columnas.llegan, p => p.llegan, num], ["van", TX.columnas.van, p => p.van, num], ["saldo", TX.columnas.saldo, p => p.saldo, x => masMenos(x, num)],
    ["cada", TX.columnas.cada, p => p.saldo / p.viven * 1000, x => masMenos(x, y => dec(y, 1))], ["sin", TX.columnas.sin, p => p.sinDecir / (p.sinDecir + p.llegan) * 100, pct],
    ["rep", TX.columnas.rep, p => p.repartido, x => masMenos(x, num)], ["ext", TX.columnas.ext, p => p.exterior, num], ["p22", TX.columnas.p22, p => p.p22, num], ["cambio", TX.columnas.cambio, p => p.cambio, x => masMenos(x, pct)]];
  function pintarTabla() {
    const col = COLS.find(x => x[0] === orden.k), T = todas().sort((a, b) => (typeof col[2](a) === "string" ? col[2](a).localeCompare(col[2](b), "es") : col[2](a) - col[2](b)) * (orden.sube ? 1 : -1));
    $("mu-tabla").innerHTML = `<caption class="solo-lector">${TX.tabla(D.desde, D.anio)}</caption><thead><tr>${COLS.map(([k, t]) =>
      `<th scope="col" aria-sort="${orden.k === k ? (orden.sube ? "ascending" : "descending") : "none"}"><button type="button" data-k="${k}">${t}</button></th>`).join("")}</tr></thead>
      <tbody>${T.map(p => `<tr class="${p.c === E.p ? "marca" : ""}">${COLS.map(([k, , v, f], i) => i ? `<td class="${k === "saldo" || k === "cada" ? (p.dudoso ? "duda" : v(p) > 0 ? "gana" : "pierde") : k === "rep" && p.dudoso ? "duda" : ""}">${f(v(p))}</td>`
        : `<th scope="row"><span>${bandera(p.c)}${esc(p.n)}</span></th>`).join("")}</tr>`).join("")}</tbody>`;
  }
  function pintarTramos() {
    const v = suma(deps, d => d.viv), s = suma(deps, d => d.sin), p22 = suma(deps, d => d.p22);
    const fila = (n, l, i) => { const a = suma(l, d => d.viv), b = suma(l, d => d.sin); return `<tr><th scope="row">${i == null ? "" : `<i style="background:var(--mu-pob-${i + 1})"></i>`}${n}</th><td>${num(l.length)}</td><td>${num(suma(l, d => d.p22))}</td><td>${pct(suma(l, d => d.p22) / p22 * 100)}</td><td>${num(a)}</td><td>${pct(b / a * 100)}</td><td>${pct(suma(l, d => d.mot.uso_temporal) / a * 100)}</td></tr>`; };
    $("mu-tramos").innerHTML = `<caption class="solo-lector">${TX.tablaTramos(D.censo_antes, D.anio)}</caption><thead><tr>${TX.columnasTramos.map(c => `<th scope="col">${c}</th>`).join("")}</tr></thead>
      <tbody>${tramos().map(t => fila(t.n, t.l, t.i)).join("")}${fila(TX.todoElPais, deps)}</tbody>`;
  }
  function pintarCorredores() {
    const l = pares().filter(x => !E.p || x.o === E.p || x.d === E.p).slice(0, 12), max = l[0].v;
    $("mu-corr-tit").textContent = TX.flujos(E.p && prov[E.p].n);
    $("mu-corr").innerHTML = l.map(x => `<li><button type="button" data-par="${x.o}-${x.d}" aria-pressed="${E.par === `${x.o}-${x.d}`}"><span class="mu-corr-cab"><span class="rt-c-ruta"><em>${TX.dePar}</em> <span>${bandera(x.o)}${esc(prov[x.o].corto)}</span> <em>${TX.aPar}</em> <span>${bandera(x.d)}${esc(prov[x.d].corto)}</span></span><span class="rt-c-v">${num(x.v)}</span></span>
      <span class="mu-ida" aria-hidden="true"><i class="${x.d === E.p ? "l" : x.o === E.p ? "v" : ""}" style="width:${x.v / max * 100}%"></i></span><span class="rt-c-prod">${TX.flujoVuelta(num(M[x.d][x.o]), esc(saldoPar(x.o, x.d)))}</span></button></li>`).join("");
  }
  function pintar() {
    // las listas se escriben de nuevo: el foco vuelve al mismo botón, para que el teclado no lo pierda
    const act = document.activeElement, caja = act && act.closest && act.closest("#mu-lado-lista,#mu-corr"), k = caja && (act.dataset.p ? "p" : act.dataset.dep ? "dep" : act.dataset.par ? "par" : "");
    const sel = k ? `#${caja.id} [data-${k}="${act.dataset[k]}"]` : "";
    // la marca azul del conmutador va al botón elegido (--i, como en rutas.js): sin eso quedaba en el primero y el elegido, con la letra
    // blanca, no se leía (pedido del autor del 26 de noviembre de 2026)
    const marcar = (s, si) => raiz.querySelectorAll(s).forEach((b, i) => { b.setAttribute("aria-pressed", String(si(b))); if (si(b)) b.parentNode.style.setProperty("--i", i); });
    marcar(".mu-vistas button", b => b.dataset.vista === E.vista);
    marcar(".mu-medidas button", b => b.dataset.m === E.medida);
    raiz.dataset.vista = E.vista;
    $("mu-prov").value = E.p;
    $("mu-cada").checked = E.cada;
    $("mu-motivo").value = E.motivo;
    raiz.querySelectorAll("[data-solo]").forEach(x => { x.hidden = !x.dataset.solo.split(" ").includes(E.vista); });
    $("mu-mapa-tit").textContent = TX.mapaTit[E.vista];
    $("mu-mapa-sub").textContent = TX.mapaSub[E.vista](E.vista === "mudanzas" ? D.desde : D.censo_antes, D.anio);
    pintarKpis(); pintarLado(); pintarFicha(); pintarLeyenda(); pintarFrase();
    if (E.vista === "mudanzas") { pintarCorredores(); pintarMatriz(); pintarTabla(); } else pintarTramos();
    if (sel) document.querySelector(sel)?.focus({preventScroll: true});
    dibujar(); enlace();
  }
  raiz.addEventListener("click", ev => {
    const b = ev.target.closest("button");
    if (!b) return;
    if (b.dataset.vista) { E.vista = b.dataset.vista; E.dep = ""; const c = E.p; pintar(); if (svg) elegir(c); }
    else if (b.dataset.m) { E.medida = b.dataset.m; pintar(); }
    else if (b.dataset.p) { elegir(b.dataset.p === E.p && b.closest("#mu-lado-lista") ? "" : b.dataset.p); }
    else if (b.dataset.dep) { elegirDep(b.dataset.dep === E.dep ? "" : b.dataset.dep); }
    else if (b.dataset.par) { const [x, y] = b.dataset.par.split("-"); E.par === b.dataset.par ? elegirPar("", "") : elegirPar(x, y); }
    else if (b.dataset.k) { orden = {k: b.dataset.k, sube: orden.k === b.dataset.k ? !orden.sube : b.dataset.k === "n"}; pintarTabla(); raiz.querySelector(`[data-k="${b.dataset.k}"]`).focus(); }
    else if (b.id === "mu-ficha-cerrar") { E.dep ? elegirDep("") : E.par ? elegirPar("", "") : elegir(""); $("mu-prov").focus(); }
  });
  // Escape cierra el informe desde la página o desde la herramienta: si el foco está en un menú o en la lupa, es de ellos
  document.addEventListener("keydown", ev => {
    if (ev.key !== "Escape" || !(E.p || E.dep || E.par) || !(document.activeElement === document.body || raiz.contains(document.activeElement))) return;
    E.dep ? elegirDep("") : E.par ? elegirPar("", "") : elegir("");
  });
  $("mu-prov").addEventListener("change", ev => elegir(ev.target.value));
  $("mu-cada").addEventListener("change", ev => { E.cada = ev.target.checked; pintar(); });
  $("mu-motivo").addEventListener("change", ev => { E.motivo = ev.target.value; pintar(); });
})();
