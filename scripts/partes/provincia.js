// Parte de datina.js del perfil de provincia, que piden provincia.html y las 24 páginas fijas de las provincias (provincia-neuquen.html...),
// que 03 arma copiando provincia.html. Plan técnico, fase 5 (25 de noviembre de 2026): 03_construir_sitio.py la publica en
// sitio/partes/provincia.js, achicada como datina.js, y solo esas páginas la piden, antes de datina.js. Acá solo se anota: datina.js la
// corre con parte("provincia") donde estaba este código, justo después de INDP, así que tiene a mano todo lo que datina.js definió antes.
// Era un solo tramo de datina.js, que va acá entero: los temas del perfil (PERFIL_GRUPOS, que 03 lee de acá para la silueta y el menú),
// la capital (CAP_P, que 03 también lee), las tarjetas con sus tiras, Dónde se destaca, Comparar con otra provincia (?con=), Cómo cambió su
// puesto, los censos 2010 y 2022, las escuelas y los hospitales (EST, con Leaflet), el menú de la página, pintarPanel y el pie (el CSV y la
// cita). INDP queda en datina.js: lo usan "En cifras", los minigráficos y la lupa en todas las páginas. Lo que se declara acá adentro
// queda para esta parte, salvo los dos dibujos que datina.js corre al cargar, al cambiar el ancho y al elegir otra provincia: van en
// PERFIL_PROV, al final. En las demás páginas PERFIL_PROV no hace nada.
window.DATINA_PARTES = window.DATINA_PARTES || {};
window.DATINA_PARTES["provincia"] = () => {
// el perfil por tema (etapa 27, pedido del autor, como los perfiles de USAFacts). Cada indicador lleva su tema en g. El último grupo es la
// capital de la provincia, con los datos del censo de su municipio y su puesto entre las 24 capitales. El constructor deja la misma estructura
// con tarjetas vacías mientras carga (lee PERFIL_GRUPOS y los g de acá) y escribe el menú de la página (perfil_menu en 03)
const PERFIL_GRUPOS = [["trabajo", "Trabajo"], ["social", "Seguridad social"], ["economia", "Economía"], ["salud", "Salud"], ["educacion", "Educación"], ["seguridad", "Seguridad"],
  ["poblacion", "Población y migraciones"], ["gobierno", "Gobierno"], ["vivienda", "Vivienda y servicios"], ["energia", "Energía"],
  ["turismo", "Turismo y naturaleza"], ["capital", "La capital"]];
const CAP_P = [
  {id:"a-viviendas-alquiler", g:"capital", cap:true, veces:true, lab:"Viviendas por habitante", det:"viviendas particulares cada 1.000 habitantes, Censo 2022",
    d:T.capitales, k:"viviendas_1000", pais:R.capitales_pais.viviendas_1000, f:n0},
  {id:"a-viviendas-alquiler", g:"capital", cap:true, veces:true, lab:"Hogares que alquilan en la capital", det:"% de los hogares, Censo 2022",
    d:T.capitales, k:"alquila", pais:VV.pct_alquila, f:pct},
  {id:"a-viviendas-alquiler", g:"capital", cap:true, veces:true, lab:"Hacinamiento crítico", det:"% de los hogares con más de tres personas por cuarto, Censo 2022",
    d:T.capitales, k:"hacinamiento", pais:VV.pct_hacinamiento, f:pct},
];
// los textos del perfil (etapa 5 del inglés, 10 de diciembre de 2026): en inglés, scripts/en/partes/provincia.js los reemplaza con las mismas
// claves (EN.textos), apenas corre esta línea y antes de que se use ninguno (textosDe). Los temas y la capital quedan escritos arriba en
// castellano, porque 03 los lee de este archivo: el inglés los cambia por su clave (grupo y cap). Lo que llega en castellano en los datos
// (los indicadores de "Cómo cambió su puesto" y de los censos y el nivel de los hospitales) pasa por dato(): en inglés, "valores" de textos.json
const TP = textosDe("provincia", {
  grupo: (g, t) => t,
  cap: c => [c.lab, c.det],
  dato: s => s,
  nom: c => NOMBRES[c],
  orden: (a, b) => NOMBRES[a].localeCompare(NOMBRES[b], "es"),
  tabla: t => `Tabla: ${t}`,
  pais: v => ` País: ${v}.`,
  // las tarjetas del perfil
  invita: "Elegí una provincia",
  posicion: (puesto, pais, vz, ocde) => `${puesto}.${pais == null ? "" : ` País: ${pais}.`}${vz ? ` Es ${vz}.` : ""}${ocde == null ? "" : ` Promedio de la OCDE: ${ocde}.`}`,
  capitales: (orden, n) => puestoTxt(orden, n, "capitales"),
  veces: (v, pais, debajo) => vecesPais(v, pais, debajo),
  sinTotal: "Sin total nacional comparable",
  sinDatoProv: n => `Sin dato para ${n}: la cifra es la del total del país.`,
  totalPais: "Total del país",
  capital: (cap, esCaba) => !cap ? "La capital" : esCaba ? "CABA, entre las capitales" : `Su capital, ${cap}`,
  titulo: n => n ? `${n} en números` : "¿Cómo se compara tu provincia con el país?",
  pestana: n => `${n} en números | Datina`,
  // Dónde se destaca
  destaca: "Dónde se destaca",
  destacaSub: n => `Los indicadores del perfil en los que ${n} tiene una de las tres cifras más altas o más bajas de las 24 jurisdicciones. Que una cifra sea alta o baja no dice si es buena o mala.`,
  destacaNada: n => `En los indicadores del perfil, ${n} no tiene ninguna de las tres cifras más altas ni de las tres más bajas de las 24 jurisdicciones.`,
  // Comparar con otra provincia
  compara: "Comparar con otra provincia",
  comparaCon: n => `Comparar ${n} con`,
  elegiJur: "Elegí una jurisdicción",
  sinDato: "Sin dato",
  dos: (a, b) => `${a} y ${b}`,
  conPais: t => `${t}, con el total del país`,
  indicador: "Indicador",
  paisCol: "País",
  comparaNota: "Los mismos indicadores del perfil, con su período. Que una cifra sea más alta no dice si es mejor o peor.",
  // Cómo cambió su puesto
  puestos: "Cómo cambió su puesto",
  puestosSub: n => `El lugar de ${n} entre las 24 jurisdicciones, cada dos años. Arriba, el mejor puesto (en mortalidad o robos, la cifra más baja): ` +
    `verde si mejoró y rojo si empeoró. El puesto compara con las otras jurisdicciones: la cifra de ${n} puede mejorar aunque el puesto empeore.`,
  puestoAnio: (anio, p) => `${anio}: puesto ${p}`,
  ordinal: p => `${p}.º`,
  cambio: (dif, neutro) => !dif ? "Mismo puesto" : `${neutro ? "Cambió" : dif > 0 ? "Mejoró" : "Empeoró"} ${Math.abs(dif)} ${Math.abs(dif) === 1 ? "puesto" : "puestos"}`,
  porAnio: s => `Puesto por año: ${s.map(r => `${r.anio}, ${r.puesto}`).join(". ")}.`,
  deA: (ini, fin, num) => `En ${ini.anio}, puesto ${ini.puesto} (${num(ini.valor)}). En ${fin.anio}, puesto ${fin.puesto} (${num(fin.valor)}).`,
  puestosNota: "Más recursos propios cuenta como mejora: es menos dependencia de los fondos nacionales. El gasto en personal va en gris porque " +
    "más gasto no es por sí solo mejor ni peor, y su puesto 1 es la cifra más alta.",
  // los censos 2010 y 2022
  censos: "Cómo cambió entre los censos 2010 y 2022",
  censosSub: (n, pv, pvPais) => `Entre los censos de 2010 y 2022, la población de ${n} ${pv >= 0 ? "creció" : "bajó"} ${pct(Math.abs(pv))}, ` +
    `y la del país, ${pct(pvPais)}. Estos son los tres indicadores del censo que más cambiaron, en puntos. Que un número suba o baje no dice por ` +
    `sí solo si es mejor o peor.`,
  puntos: v => `${v > 0 ? "+" : v < 0 ? "−" : ""}${n1(Math.abs(v))} puntos`,
  censoDeA: (r, p) => `De ${pct(r.valor_2010)} en 2010 a ${pct(r.valor_2022)} en 2022.${p ? ` País: de ${pct(p.valor_2010)} a ${pct(p.valor_2022)}.` : ""}`,
  censosTabla: n => `${n} en los censos 2010 y 2022`,
  cambioCol: "Cambio",
  // Grandes empresas
  empresas: "Grandes empresas",
  empresasSub: n => `Hasta tres empresas de la lista de empresas grandes de ARCA con un establecimiento que produce en ${n}, en orden alfabético. No es un orden de tamaño. Lista revisada en ${R.grandes_empresas.revisado}.`,
  empresaQue: r => `${esc(r.actividad)}, ${esc(r.lugar)}`,
  empresaFuente: r => `Fuente de ${r.senal_fecha.slice(0, 4)}`,
  empresasNota: n => n ? `La lista suma ${n === 1 ? "otra" : `otras ${n}`} en la provincia, y dice cuáles tuvieron una parada, un recorte o un cierre.` : "Son todas las de la lista en la provincia.",
  empresasVer: "Ver el mapa de todas",
  lideres: "Quién lidera, rubro por rubro",
  lideresSub: n => `Las tres con la parte más grande de cada rubro en ${n}: empresas, bancos o marcas.`,
  lideresRubro: {"petróleo": "Producción de petróleo", "gas": "Producción de gas", "nafta y gasoil": "Venta de nafta y gasoil", "bancos": "Sucursales bancarias", "autos nuevos": "Autos nuevos inscriptos"},
  lideresPer: r => r.desde === r.hasta ? mesPer(r.hasta) : `${mesPer(r.desde)} a ${mesPer(r.hasta)}`,
  lideresFuente: "Fuentes: Secretaría de Energía, Banco Central y DNRPA.",
  lideresVer: "Ver el mapa por rubro",
  censosNota: "Cuadros del INDEC de los censos 2010 y 2022. El de 2010 fue un censo de hecho (contó a las personas donde estaban esa noche) y " +
    "el de 2022, de derecho (donde viven). En 2022 la computadora incluye notebook y tableta, así que su suba puede ser en parte por la pregunta.",
  // Escuelas y hospitales: las categorías (singular y plural), el mes de cada fuente y cada frase
  cat: {est: ["estatal", "estatales"], priv: ["privada", "privadas"], soc: ["de gestión social o cooperativa", "de gestión social o cooperativa"],
    prov: ["provincial", "provinciales"], mun: ["municipal", "municipales"], nac: ["nacional", "nacionales"], univ: ["universitario", "universitarios"],
    mixta: ["mixto", "mixtos"]},
  mes: (m, a) => `${MESES[m - 1]} de ${a}`,
  pl: (n, uno, varios) => `${n0(n)} ${n === 1 ? uno : varios}`,
  lista: partes => partes.length < 2 ? partes.join("") : partes.slice(0, -1).join(", ") + " " + yE(partes[partes.length - 1]),
  estSub: (n, fp, fr) => `Las escuelas primarias y secundarias y los hospitales públicos con internación de ${n}, sobre el mapa del ` +
    `Instituto Geográfico Nacional. Escuelas del padrón oficial${fp ? ` de ${fp}` : ""} y hospitales del registro federal de salud${fr ? ` de ${fr}` : ""}.`,
  hospital: (cat, niv, det) => `Hospital ${cat} con internación, ${niv === "ESCIG" ? "general" : niv === "ESCIESM" ? "especializado en salud mental" : "especializado"}` +
    `${det ? `: ${det.charAt(0).toLowerCase() + det.slice(1)}` : ""}`,
  escuela: (cat, p, s, tec, rural) => `Escuela ${cat}, ${TP.lista([p ? "primaria" : "", tec ? "secundaria técnica" : s ? "secundaria" : ""].filter(Boolean))}${rural ? ", rural" : ""}`,
  notaPunto: (r, dep, fuera) => {
    const la = r.t === "e" ? "la" : "lo";
    if (r.u === "c") return `Sin ubicación confirmada: la fuente ${la} pone lejos de su departamento y ninguna fuente oficial confirma dónde está. No se dibuja en el mapa.`;
    if (r.u === "n") return "La fuente no da su ubicación. No se dibuja en el mapa.";
    const partes = [];
    if (r.cor === "p") partes.push(`Ubicación corregida por Datina: la fuente ${la} ponía en otro lugar, y se usó ${r.u === "m" ? "su domicilio" : "el centro de su localidad"} según Georef (IGN).`);
    else if (r.cor === "a") partes.push(`Ubicación agregada por Datina: la fuente no la daba, y se usó ${r.u === "m" ? "su domicilio" : "el centro de su localidad"} según Georef (IGN).`);
    else if (r.u === "m") partes.push("Ubicación tomada de su domicilio con Georef (IGN): la fuente daba solo el centro de su localidad.");
    else if (r.u === "a") partes.push("Ubicación aproximada: la fuente da el centro de su localidad, no el edificio.");
    if (r.cor === "d") partes.push(`Departamento corregido por Datina: la fuente ${la} anota en otro, pero el lugar está en ${dep} según Georef (IGN).`);
    if (r.fk) partes.push(`El punto de la fuente cae a ${TP.pl(r.fk, "km", "km")} del departamento en que ${la} anota.`);
    if (fuera) partes.push("Queda fuera del mapa de departamentos del sitio.");
    return partes.join(" ");
  },
  sinMapa: "No se pudo cargar el mapa. El buscador y la tabla por departamento tienen los mismos datos.",
  noCargo: n => `No se pudieron cargar las escuelas y los hospitales de ${n}.`,
  reintentar: "Volver a intentar",
  sinPunto: n => `${TP.pl(n, "sin punto en el mapa", "sin punto en el mapa")}: ${n === 1 ? "está" : "están"} en el buscador`,
  nivel: n => n === "p" ? " con primaria" : n === "s" ? " con secundaria" : " primarias y secundarias",
  ningunoEst: (n, esE, nivel) => `${n} no tiene ${esE ? "escuelas" + nivel : "hospitales públicos con internación"} en estas fuentes.`,
  leadE: (n, total, nivel, cats, rurales, top) => `${n} tiene ${TP.pl(total, "escuela", "escuelas")}${total === 1 ? nivel.replace("primarias y secundarias", "primaria o secundaria") : nivel} de educación común: ` +
    TP.lista(cats.map(([k, v]) => TP.pl(v, ...TP.cat[k]))) + `. El ${pct(rurales / total * 100)} ${rurales === 1 && total === 1 ? "es rural" : "son rurales"}.` +
    (top ? ` El departamento con más es ${top[0]}, con ${n0(top[1])}.` : ""),
  leadH: (n, total, cats, ti, deps, sinH) => `${n} tiene ${TP.pl(total, "hospital público", "hospitales públicos")} con internación: ` +
    TP.lista(cats.map(([k, v]) => TP.pl(v, ...TP.cat[k]))) + `. ` +
    `${!ti ? "Ninguno tiene" : ti === total ? (ti === 1 ? "Tiene" : "Todos tienen") : TP.pl(ti, "tiene", "tienen")} terapia intensiva. ` +
    (deps > 1 ? (sinH ? `En ${n0(sinH)} de sus ${n0(deps)} departamentos no hay ninguno.` : "Todos sus departamentos tienen al menos uno.") : ""),
  colsE: ["Escuelas", "Con primaria", "Con secundaria", "Privadas", "Rurales"],
  colsH: ["Hospitales", "Provinciales", "Municipales", "Otros públicos", "Con terapia intensiva"],
  departamento: "Departamento",
  estTabla: (n, esE, nivel) => `${esE ? "Escuelas" + nivel : "Hospitales públicos con internación"} de ${n}, por departamento`,
  estNota: (n, padron, refes, aprox, corr, sinConf) => `Escuelas: las localizaciones de educación común con primaria o secundaria del Padrón Oficial de Establecimientos Educativos ` +
    `(Ministerio de Capital Humano${padron ? `, ${padron}` : ""}), con su ubicación del Mapa Educativo Nacional. Un mismo edificio puede ` +
    `tener dos y una puede dar los dos niveles. Hospitales: los establecimientos públicos con internación del Registro Federal de Establecimientos de Salud ` +
    `(Ministerio de Salud${refes ? `, ${refes}` : ""}), sin las residencias para personas mayores. En ${n}, ` +
    `${TP.pl(aprox, "escuela tiene", "escuelas tienen")} ubicación aproximada (el centro de su localidad)` +
    (corr.length ? `, Datina corrigió o completó a mano ${TP.lista(corr.map(([k, v]) => k === "p" ? TP.pl(v, "ubicación", "ubicaciones") : TP.pl(v, "departamento", "departamentos")))} con Georef (IGN)` : "") +
    (sinConf ? ` y ${sinConf === 1 ? "una no se dibuja" : `${n0(sinConf)} no se dibujan`} porque ninguna fuente oficial confirma dónde ${sinConf === 1 ? "está" : "están"}` : "") +
    `. Mapa de fondo: Instituto Geográfico Nacional. Imagen satelital: Esri, Maxar y Earthstar Geographics. `,
  descargar: n => `Descargar la tabla de ${n} (CSV)`,
  mapaNombre: (n, cuantos, esE) => `Mapa de ${n} con ${n0(cuantos)} ${esE ? "escuelas" : "hospitales públicos"}. Con el teclado, las flechas lo mueven y las teclas más y menos ` +
    "lo acercan y lo alejan. La misma información está en el buscador y en la tabla por departamento.",
  coinciden: n => n ? `${TP.pl(n, "coincide", "coinciden")}${n > 15 ? ": las primeras 15" : ""}` : "Ninguna escuela ni hospital coincide.",
  departamentoDe: d => `Departamento ${d}.`,
  cerrar: "Cerrar",
  // los créditos del mapa (Leaflet)
  ign: "Instituto Geográfico Nacional",
  imagen: "Imagen: Esri, Maxar, Earthstar Geographics",
  // el pie: el CSV del perfil y la cita
  csvCols: ["tema", "indicador", "detalle", "valor", "pais", "puesto", "de", "ficha"],
  descargado: "Perfil descargado",
  cita: (n, url, hoy) => `Datina (${hoy.getFullYear()}). ${n} en números. ${url}. Consultado el ${hoy.getDate()} de ${MESES[hoy.getMonth()]} de ${hoy.getFullYear()}.`,
  citaOk: "Cita copiada",
  citaMal: "No se pudo copiar",
  citar: "Copiar cita",
});
const PERFIL = [...INDP, ...CAP_P.map(c => { const [lab, det] = TP.cap(c); return {...c, lab, det}; })];
const grilla = document.getElementById("prov-grid") || document.createElement("div");
grilla.innerHTML = PERFIL_GRUPOS.map(([g, tit]) => `<section class="perfil-grupo" id="pg-${g}" aria-labelledby="pg-${g}-t"><div class="perfil-cab">` +
    `<h2 class="bloque-grupo" id="pg-${g}-t"><span>${TP.grupo(g, tit)}</span></h2></div>` +
    `<div class="perfil-tarjetas">` + PERFIL.map((c, j) => c.g !== g ? "" : `<a class="tarjeta dp" href="#${c.id}" data-i="${j}"><span class="dp-lab">${c.lab}</span>
  <span class="dp-num"></span><span class="dp-det">${c.det}</span><svg class="dp-tira" aria-hidden="true"></svg><span class="dp-pos"></span><span class="dp-aclara"></span></a>`).join("") +
    `</div></section>`).join("");
// Tira con las 24 jurisdicciones: puntos claros, raya oscura para el país y punto grande para la elegida
function tiras() {
  grilla.querySelectorAll(".dp").forEach(el => {
    const c = PERFIL[+el.dataset.i], nodo = el.querySelector(".dp-tira"), svg = d3.select(nodo);
    const w = Math.max(160, nodo.clientWidth || 200), h = 26;
    svg.attr("viewBox", `0 0 ${w} ${h}`).selectAll("*").remove();
    c.x = d3.scaleLinear().domain(d3.extent([...c.d.map(d => d[c.k]), ...(c.pais == null ? [] : [c.pais])])).range([7, w - 7]);
    svg.append("line").attr("x1", 7).attr("x2", w - 7).attr("y1", h/2).attr("y2", h/2).attr("stroke", css("--line")).attr("stroke-width", 2);
    svg.selectAll("circle.o").data(c.d).join("circle").attr("class","o").attr("cx", d => c.x(d[c.k])).attr("cy", h/2).attr("r", 3.2)
      .attr("fill", css("--celeste")).attr("opacity", .45);
    if (c.pais != null) svg.append("line").attr("x1", c.x(c.pais)).attr("x2", c.x(c.pais)).attr("y1", 4).attr("y2", h - 4).attr("stroke", css("--ink")).attr("stroke-width", 1.5);
    svg.append("circle").attr("class","elegida").attr("cy", h/2).attr("r", 6.5).attr("fill", css("--celeste-fuerte"))
      .attr("stroke", tono("#fff", "fondo")).attr("stroke-width", 2).attr("opacity", 0);
  });
}
function cambiarTexto(el, t, animar) {
  if (el.textContent.replaceAll(NBSP, " ") === t) return;
  if (!animar || REDUCIR) { el.textContent = t; return; }
  el.animate([{opacity:1}, {opacity:0}], {duration:100, easing:"ease-out"}).onfinish = () => {
    el.textContent = t;
    el.animate([{opacity:0, transform:"translateY(4px)"}, {opacity:1, transform:"none"}], {duration:200, easing:"cubic-bezier(.23,1,.32,1)"});
  };
}
// "Dónde se destaca" (etapa 6 del plan de mejora, decisión del autor del 27 de octubre de 2026): arriba del perfil, los indicadores en los
// que la provincia elegida tiene las cifras más altas o más bajas de las 24 (puestos 1 a 3 y 22 a 24), hasta tres de cada lado, con la
// frase neutra de puestoTxt: que una cifra sea alta no dice si es buena o mala. Salen de los indicadores del perfil, sin los de la capital
function pintarDestaca() {
  const caja = document.getElementById("prov-destaca"); if (!caja) return;
  const nombre = TP.nom(prov);
  if (!NOMBRES[prov]) { caja.hidden = true; caja.innerHTML = ""; return; }
  const cand = INDP.map(c => {
    const fila = c.d.find(d => d.codigo_indec === prov), n = c.d.length;
    if (!fila || fila[c.k] == null || n < 20) return null;
    const orden = [...c.d].sort((a, b) => b[c.k] - a[c.k]).findIndex(d => d.codigo_indec === prov) + 1;
    return {c, fila, orden, n, lado: orden <= 3 ? 0 : orden > n - 3 ? 1 : -1, extremo: Math.min(orden, n - orden + 1)};
  }).filter(x => x && x.lado >= 0).sort((a, b) => a.extremo - b.extremo);
  // hasta tres por lado y una sola tarjeta por ficha de cada lado (Aprender en matemática y en lengua son la misma ficha)
  const elegidas = [[], []];
  cand.forEach(x => { const l = elegidas[x.lado]; if (l.length < 3 && !l.some(y => y.c.id === x.c.id)) l.push(x); });
  const tarjetas = [...elegidas[0], ...elegidas[1]];
  caja.hidden = false;
  yaEscrito(caja).innerHTML = `<h2 class="bloque-grupo" id="prov-destaca-t">${TP.destaca}</h2>` +
    (tarjetas.length ? `<p class="prov-destaca-sub">${TP.destacaSub(nombre)}</p>` +
      `<div class="perfil-tarjetas">` + tarjetas.map(({c, fila, orden, n}) => `<a class="tarjeta dp" href="#${c.id}"><span class="dp-lab">${c.lab}</span>` +
        `<span class="dp-num">${c.f(fila[c.k])}</span><span class="dp-det">${c.det}</span>` +
        `<span class="dp-pos">${puestoTxt(orden, n)}.${c.pais == null ? "" : TP.pais(c.f(c.pais))}</span></a>`).join("") + `</div>`
    : `<p class="prov-destaca-sub">${TP.destacaNada(nombre)}</p>`);
}
// F11 (plan de mejora, 31 de octubre de 2026): la provincia elegida y otra, lado a lado, con todos los indicadores del perfil y el país. La
// otra va en la dirección (?con=62), así la comparación se puede compartir
let conProv = new URLSearchParams(location.search).get("con");
function pintarCompara() {
  const caja = document.getElementById("prov-compara"); if (!caja) return;
  if (!NOMBRES[prov]) { caja.hidden = true; caja.innerHTML = ""; return; }
  if (!NOMBRES[conProv] || conProv === prov) conProv = null;
  const otras = Object.keys(NOMBRES).filter(c => c !== prov).sort(TP.orden);
  const val = (c, cod) => { const f = c.d.find(d => d.codigo_indec === cod); return f && f[c.k] != null ? c.f(f[c.k]) : TP.sinDato; };
  const tit = conProv ? TP.dos(TP.nom(prov), TP.nom(conProv)) : "";
  caja.hidden = false;
  caja.innerHTML = `<h2 class="bloque-grupo" id="prov-compara-t">${TP.compara}</h2>` +
    `<label class="selector-ficha"><span>${TP.comparaCon(TP.nom(prov))}</span><select id="compara-sel"><option value="">${TP.elegiJur}</option>` +
    otras.map(c => `<option value="${c}"${c === conProv ? " selected" : ""}>${TP.nom(c)}</option>`).join("") + `</select></label>` +
    (!conProv ? "" : `<div class="tabla-desliza" tabindex="0" role="region" aria-label="${TP.tabla(tit)}"><table class="tabla-areas tabla-compara">` +
      `<caption class="solo-lector">${TP.conPais(tit)}</caption><thead><tr><th scope="col">${TP.indicador}</th><th scope="col" class="n">${TP.nom(prov)}</th>` +
      `<th scope="col" class="n">${TP.nom(conProv)}</th><th scope="col" class="n">${TP.paisCol}</th></tr></thead><tbody>` +
      PERFIL_GRUPOS.filter(([g]) => g !== "capital").map(([g, t]) => {
        const filas = INDP.filter(c => c.g === g && c.d);
        return !filas.length ? "" : `<tr class="compara-grupo"><th colspan="4" scope="colgroup">${TP.grupo(g, t)}</th></tr>` + filas.map(c =>
          `<tr><th scope="row">${c.lab}<small>${c.det}</small></th><td class="n">${val(c, prov)}</td><td class="n">${val(c, conProv)}</td>` +
          `<td class="n">${c.pais == null ? "" : c.f(c.pais)}</td></tr>`).join("");
      }).join("") + `</tbody></table></div><p class="tabla-nota">${TP.comparaNota}</p>`);
  caja.querySelector("#compara-sel").addEventListener("change", ev => {
    conProv = ev.target.value || null;
    const u = new URL(location.href);
    if (conProv) u.searchParams.set("con", conProv); else u.searchParams.delete("con");
    history.replaceState(history.state, "", u);
    pintarCompara();
    document.getElementById("compara-sel").focus();
  });
}
// F14 (plan de mejora, 31 de octubre de 2026): el puesto de la provincia entre las 24 en los indicadores con serie anual (puestos_provincias, de 02).
// Rehecho el 5 de noviembre de 2026 (pedido y decisiones del autor): la evolución cada dos años y no una recta, con el mejor puesto arriba, verde
// si mejoró y rojo si empeoró. Como arriba siempre es mejor, verde siempre sube y rojo siempre baja, en todas las tarjetas. El color nunca va
// solo: la tarjeta lo dice en palabras. Un indicador "neutro" (el gasto en personal) va en gris, con el puesto 1 como la cifra más alta
// el dibujo, a la medida de la tarjeta para que la letra no cambie de tamaño. El marco es el puesto 1 y el 24, con el puesto solo en los extremos
function pendientePuesto(s, w) {
  const h = 92, izq = 34, der = 34, arr = 8, ab = 22, ini = s[0], fin = s[s.length - 1];
  const x = a => +(izq + (a - ini.anio) / (fin.anio - ini.anio) * (w - izq - der)).toFixed(1), y = p => +(arr + (p - 1) / 23 * (h - arr - ab)).toFixed(1);
  const marco = p => `<line class="dpp-marco" x1="${izq}" x2="${w - der}" y1="${y(p)}" y2="${y(p)}"/>` +
    (Math.abs(y(p) - y(ini.puesto)) > 11 ? `<text class="dpp-eje" x="${izq - 8}" y="${y(p)}" dy=".35em" text-anchor="end">${TP.ordinal(p)}</text>` : "");
  // los años que entren enteros, y si no entran, los del medio abreviados
  const entra = x(s[1].anio) - x(ini.anio) >= 30, anio = r => entra || r === ini || r === fin ? r.anio : `’${String(r.anio).slice(2)}`;
  return marco(1) + marco(24) +
    `<polyline class="dpp-linea" points="${s.map(r => `${x(r.anio)},${y(r.puesto)}`).join(" ")}"/>` +
    s.map((r, i) => `<circle class="${i === 0 ? "dpp-ini" : i === s.length - 1 ? "dpp-fin" : "dpp-punto"}" cx="${x(r.anio)}" cy="${y(r.puesto)}" r="${i === 0 ? 3.5 : i === s.length - 1 ? 4.5 : 2.5}">` +
      `<title>${TP.puestoAnio(r.anio, r.puesto)}</title></circle>`).join("") +
    `<text class="dpp-eje" x="${izq - 8}" y="${y(ini.puesto)}" dy=".35em" text-anchor="end">${TP.ordinal(ini.puesto)}</text>` +
    `<text class="dpp-val" x="${w - der + 8}" y="${y(fin.puesto)}" dy=".35em">${TP.ordinal(fin.puesto)}</text>` +
    s.map(r => `<text class="dpp-anio" x="${x(r.anio)}" y="${h - 4}" text-anchor="middle">${anio(r)}</text>`).join("");
}
function pintarPuestos() {
  const caja = document.getElementById("prov-puestos"); if (!caja) return;
  if (NOMBRES[prov] && !T.puestos_provincias) { cargarTabla("puestos_provincias").then(pintarPuestos, () => {}); return; }
  const filas = (T.puestos_provincias || []).filter(r => r.codigo_indec === prov);
  if (!NOMBRES[prov] || !filas.length) { caja.hidden = true; caja.innerHTML = ""; return; }
  const num = v => Math.abs(v) >= 1000 ? n0(v) : n1(v);
  const series = [...d3.group(filas, r => r.variable).entries()].map(([v, s]) => ({v, s: s.sort((a, b) => a.anio - b.anio)}));
  caja.hidden = false;
  yaEscrito(caja).innerHTML = `<h2 class="bloque-grupo" id="prov-puestos-t">${TP.puestos}</h2>` +
    `<p class="prov-destaca-sub">${TP.puestosSub(TP.nom(prov))}</p>` +
    `<div class="perfil-tarjetas">` +
    series.map(({v, s}) => {
      const ini = s[0], fin = s[s.length - 1], dif = ini.puesto - fin.puesto, neutro = ini.sentido === "neutro";
      const clase = neutro || !dif ? "igual" : dif > 0 ? "sube" : "baja";
      const cambio = TP.cambio(dif, neutro);
      return `<a class="tarjeta dp" href="${destinoDe("#" + ini.ficha) || "#" + ini.ficha}"${RAIZ && (destinoDe("#" + ini.ficha) || "").startsWith(RAIZ) ? ' hreflang="es"' : ""}><span class="dp-lab">${TP.dato(ini.indicador)}</span>` +
        `<span class="dp-det">${TP.dato(ini.unidad)}</span><svg class="dp-pendiente ${clase}" data-v="${v}" aria-hidden="true"></svg>` +
        `<span class="solo-lector">${TP.porAnio(s)}</span>` +
        `<span class="dp-pos"><b class="dp-cambio ${clase}">${cambio}.</b> ${TP.deA(ini, fin, num)}</span></a>`;
    }).join("") + `</div><p class="tabla-nota">${TP.puestosNota}</p>`;
  caja.querySelectorAll(".dp-pendiente").forEach(svg => {
    const w = Math.max(160, svg.clientWidth || 200), {s} = series.find(o => o.v === svg.dataset.v);
    svg.setAttribute("viewBox", `0 0 ${w} 92`);
    svg.innerHTML = pendientePuesto(s, w);
  });
}
// F12 (plan de mejora, 31 de octubre de 2026): cómo cambió la provincia entre los censos 2010 y 2022. Arriba, la población, y después los tres
// indicadores que más cambiaron, en puntos y sin importar el signo, con el país al lado. Debajo, una tabla con los cinco
function pintarCensos() {
  const caja = document.getElementById("prov-censos"); if (!caja) return;
  const filas = (T.censos_provincias || []).filter(r => r.codigo_indec === prov).sort((a, b) => a.orden - b.orden);
  const CZ = R.censos;
  if (!NOMBRES[prov] || !filas.length || !CZ) { caja.hidden = true; caja.innerHTML = ""; return; }
  const pais = k => (T.censos_pais || []).find(r => r.indicador === k), pv = CZ.pob_var_prov[prov];
  const puntos = TP.puntos;
  caja.hidden = false;
  yaEscrito(caja).innerHTML = `<h2 class="bloque-grupo" id="prov-censos-t">${TP.censos}</h2>` +
    `<p class="prov-destaca-sub">${TP.censosSub(TP.nom(prov), pv, CZ.pob_var)}</p>` + `<div class="perfil-tarjetas">` + filas.slice(0, 3).map(r => {
    const p = pais(r.indicador);
    return `<div class="tarjeta dp"><span class="dp-lab">${TP.dato(r.nombre)}</span><span class="dp-num">${puntos(r.cambio)}</span><span class="dp-det">${TP.dato(r.unidad)}</span>` +
      `<span class="dp-pos">${TP.censoDeA(r, p)}</span></div>`;
  }).join("") + `</div>` +
    `<div class="tabla-desliza" tabindex="0" role="region" aria-label="${TP.tabla(TP.censosTabla(TP.nom(prov)))}"><table class="tabla-areas tabla-compara">` +
    `<caption class="solo-lector">${TP.censosTabla(TP.nom(prov))}</caption><thead><tr><th scope="col">${TP.indicador}</th><th scope="col" class="n">2010</th>` +
    `<th scope="col" class="n">2022</th><th scope="col" class="n">${TP.cambioCol}</th></tr></thead><tbody>` +
    filas.map(r => `<tr><th scope="row">${TP.dato(r.nombre)}<small>${TP.dato(r.unidad)}</small></th><td class="n">${pct(r.valor_2010)}</td><td class="n">${pct(r.valor_2022)}</td>` +
      `<td class="n">${puntos(r.cambio)}</td></tr>`).join("") + `</tbody></table></div>` +
    `<p class="tabla-nota">${TP.censosNota}</p>`;
}
// Las grandes empresas que producen en la provincia (28 de diciembre de 2026): las tres del mapa de Sector privado, cada una con lo que hace y su
// fuente, y las demás de la lista con el enlace a la ficha
function pintarEmpresas() {
  const caja = document.getElementById("prov-empresas"); if (!caja) return;
  if (NOMBRES[prov] && !(T.grandes_empresas && T.empresas_lideres)) { Promise.all(["grandes_empresas", "empresas_lideres"].map(cargarTabla)).then(pintarEmpresas, () => {}); return; }
  const filas = (T.grandes_empresas || []).filter(r => r.codigo_indec === prov), tres = filas.filter(r => r.en_el_mapa === "sí");
  if (!NOMBRES[prov] || !tres.length) { caja.hidden = true; caja.innerHTML = ""; return; }
  caja.hidden = false;
  const en = destinoDe("#f-grandes-empresas") || "#f-grandes-empresas";
  yaEscrito(caja).innerHTML = `<h2 class="bloque-grupo" id="prov-empresas-t">${TP.empresas}</h2>` +
    `<p class="prov-destaca-sub">${TP.empresasSub(TP.nom(prov))}</p><ul class="ge-tarjetas">` + tres.map(r => `<li class="tarjeta"><b>${esc(r.empresa)}</b><p>${TP.empresaQue(r)}</p>` +
      `<p class="ge-fu"><a href="${esc(r.senal_fuente)}" target="_blank" rel="noopener">${TP.empresaFuente(r)}</a></p></li>`).join("") + `</ul>` +
    `<p class="tabla-nota">${TP.empresasNota(filas.length - tres.length)} <a href="${en}?prov=${prov}">${TP.empresasVer}</a></p>` + lideresProv();
}
// quién lidera en la provincia (29 de diciembre de 2026): las tres primeras de cada rubro, con su parte. Petróleo y gas, solo donde se producen
function lideresProv() {
  const en = destinoDe("#f-empresas-lideres") || "#f-empresas-lideres", filas = T.empresas_lideres.filter(r => r.codigo_indec === prov && r.puesto && r.puesto <= 3);
  const rubros = [...new Set(filas.map(r => r.rubro))].map(k => filas.filter(r => r.rubro === k));
  return `<h3 class="li-titulo">${TP.lideres}</h3><p class="prov-destaca-sub">${TP.lideresSub(TP.nom(prov))}</p><ul class="ge-tarjetas li-tarjetas">` + rubros.map(xs =>
    `<li class="tarjeta"><h4>${TP.lideresRubro[xs[0].rubro]}</h4><p class="ge-fu">${TP.lideresPer(xs[0])}</p><ol class="li-barras">` + xs.map(r =>
      `<li><b>${esc(r.empresa)}</b><span>${pct(r.pct)}</span><i style="--w:${(r.pct / xs[0].pct * 100).toFixed(2)}%"></i></li>`).join("") + `</ol></li>`).join("") +
    `</ul><p class="tabla-nota">${TP.lideresFuente} <a href="${en}?prov=${prov}">${TP.lideresVer}</a></p>`;
}
/* Escuelas y hospitales de la provincia (9 de noviembre de 2026, docs/roadmap/ESTABLECIMIENTOS.md). La tabla de cada jurisdicción
   (datos/establecimientos/<código>.csv, la arma establecimientos_sitio.py) se baja cuando la sección se acerca a la pantalla. El marcado es fijo
   en la plantilla: pintarPanel llama a esta función también cada vez que cambia el ancho, y entonces el mapa solo se acomoda, sin perder lo
   elegido. Decisiones del autor: las escuelas con ubicación aproximada se ven igual que las demás (la aclaración va en su ficha y en la nota),
   y lo que la revisión a mano no pudo confirmar no se dibuja (sigue contando en su departamento y está en el buscador).
   El mapa es de Leaflet (pedido del autor del mismo día: "el fondo no me gusta", buscar otros fondos "para hacerlo más interactivo"): de fondo,
   el mapa oficial del IGN en gris, a color o la imagen satelital de Esri con los nombres del IGN, que se arrastra y se acerca hasta las calles.
   Leaflet se sirve desde el propio sitio (sitio/lib/) y se baja recién cuando hace falta. Si los servidores del fondo no contestan, los puntos se
   ven igual sobre los departamentos. Con el teclado, el mapa se mueve con las flechas, y el buscador y la tabla por departamento tienen lo mismo. */
const EST = {prov: null, filas: null, cargando: null, visible: false, capa: "e", nivel: "", fondo: "gris", elegido: null, listo: false};
const EST_CAT = {
  e: [["est", "estatal", "estatales", "--celeste-fuerte"], ["priv", "privada", "privadas", "--sol"], ["soc", "de gestión social o cooperativa", "de gestión social o cooperativa", "--ink"]],
  h: [["prov", "provincial", "provinciales", "--celeste-fuerte"], ["mun", "municipal", "municipales", "--sol"], ["nac", "nacional", "nacionales", "--ink"],
      ["univ", "universitario", "universitarios", "--ink"], ["mixta", "mixto", "mixtos", "--ink"]]
};
const EST_DEP_FUERA = {"94028": "Antártida Argentina"};  // en Georef, pero no en el mapa de departamentos del sitio
const EST_IGN = "https://wms.ign.gob.ar/geoserver/gwc/service/tms/1.0.0/";
const estColor = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || tono("#2C74B5");
const estNorm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const estMes = iso => { const m = /^(\d{4})-(\d{2})/.exec(iso || ""); return m ? TP.mes(+m[2], m[1]) : ""; };
const estDep = c => EST.nombreDep?.[c] || EST_DEP_FUERA[c] || c;
const estVisibles = () => (EST.filas || []).filter(r => r.t === EST.capa && (EST.capa !== "e" || !EST.nivel || r.niv.includes(EST.nivel)));
function estTipo(r) {
  const cat = EST_CAT[r.t].find(c => c[0] === r.cat), nom = cat ? TP.cat[cat[0]][0] : "";
  if (r.t === "h") return TP.hospital(nom, r.niv, r.det ? TP.dato(r.det) : "");
  return TP.escuela(nom, r.niv.includes("p"), r.niv.includes("s"), r.niv.includes("t"), r.det === "r");
}
const estNotaPunto = r => TP.notaPunto(r, estDep(r.dep), !!EST_DEP_FUERA[r.dep]);
function pintarEstablecimientos() {
  const caja = document.getElementById("prov-establecimientos"); if (!caja) return;
  if (!NOMBRES[prov]) { caja.hidden = true; EST.prov = null; EST.filas = null; return; }
  caja.hidden = false;
  if (!EST.listo) estPreparar(caja);
  if (EST.prov === prov) { EST.mapa?.invalidateSize(); return; }
  Object.assign(EST, {prov, filas: null, cargando: null, elegido: null, marcas: null});
  const fp = estMes(caja.dataset.padron), fr = estMes(caja.dataset.refes);
  $("est-sub").textContent = TP.estSub(TP.nom(prov), fp, fr);
  ["est-ley", "est-lead", "est-resultados", "est-tabla", "est-nota"].forEach(id => { $(id).innerHTML = ""; });
  $("est-ficha").hidden = true; $("est-q").value = "";
  EST.capaPuntos?.remove(); EST.capaDeps?.remove(); EST.anillo?.remove();
  EST.capaPuntos = EST.capaDeps = EST.anillo = null;
  $("est-lienzo").setAttribute("aria-busy", "true");
  if (EST.visible) estCargar();
}
// una sola vez: los controles y el aviso de que la sección se acerca a la pantalla
function estPreparar(caja) {
  EST.listo = true;
  // guardado en EST: un IntersectionObserver sin nadie que lo nombre puede desaparecer y no avisar nunca
  if (!("IntersectionObserver" in window)) EST.visible = true;
  else (EST.obs = new IntersectionObserver(es => { EST.visible = es.some(e => e.isIntersecting); if (EST.visible && EST.prov && !EST.filas) estCargar(); },
    {rootMargin: "600px 0px"})).observe(caja);
  const elegirEn = (id, clave) => $(id).addEventListener("click", ev => {
    const b = ev.target.closest("button[data-m]"); if (!b) return;
    const bs = [...$(id).querySelectorAll("button")];
    bs.forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    $(id).style.setProperty("--i", bs.indexOf(b));  // la marca del elegido (los conmutadores propios la mueven ellos)
    EST[clave] = b.dataset.m;
    if (clave === "fondo") { estFondo(); return; }
    if (clave === "capa") $("est-nivel").hidden = EST.capa !== "e";
    if (EST.elegido && EST.elegido.t !== EST.capa) { EST.elegido = null; $("est-ficha").hidden = true; }
    if (EST.filas) { estArmar(); estMapa(false); }
  });
  elegirEn("est-capa", "capa"); elegirEn("est-nivel", "nivel"); elegirEn("est-fondo", "fondo");
  $("est-lienzo").querySelector(".ms-zoom").addEventListener("click", ev => {
    const b = ev.target.closest("button[data-z]"); if (!b || !EST.mapa) return;
    if (b.dataset.z === "todo") estEncuadrar(!REDUCIR);
    else EST.mapa[b.dataset.z === "mas" ? "zoomIn" : "zoomOut"](1, {animate: !REDUCIR});
  });
  $("est-lead").addEventListener("click", ev => {
    if (ev.target.closest("#est-reintentar")) { $("est-lead").textContent = ""; $("est-lienzo").setAttribute("aria-busy", "true"); estCargar(); }
  });
  $("est-q").addEventListener("input", estBuscar);
  $("est-resultados").addEventListener("click", ev => {
    const b = ev.target.closest("button[data-i]"); if (b) estElegir(EST.filas[+b.dataset.i], true);
  });
  $("est-ficha").addEventListener("click", ev => {
    if (ev.target.closest("[data-cerrar]")) { EST.elegido = null; $("est-ficha").hidden = true; estMarcar(); }
  });
}
// Leaflet, una sola vez y recién cuando hace falta: 03 pone su dirección (con su huella) en la sección
let estLeaflet = null;
const estCargarLeaflet = () => estLeaflet || (estLeaflet = new Promise((ok, mal) => {
  if (window.L) return ok(window.L);
  const caja = $("prov-establecimientos"), css = document.createElement("link"), s = document.createElement("script");
  css.rel = "stylesheet"; css.href = caja.dataset.leafletCss; document.head.appendChild(css);
  s.src = caja.dataset.leaflet; s.onload = () => (window.L ? ok(window.L) : mal());
  s.onerror = () => { estLeaflet = null; mal(); };
  document.head.appendChild(s);
}));
function estCargar() {
  const p = EST.prov, caja = $("prov-establecimientos");
  if (!p || EST.cargando === p) return;
  EST.cargando = p;
  Promise.all([cargarTopoDep(), d3.text(`${RAIZ}datos/establecimientos/${p}.csv?v=${caja.dataset.v || ""}`)]).then(([topo, txt]) => {
    if (EST.prov !== p) return null;
    const num = v => v === "" || v == null ? null : +v;
    // k: un orden de dibujo mezclado y siempre el mismo para cada escuela, así ningún color tapa a los otros donde hay muchas juntas
    const mezcla = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
    const filas = d3.csvParse(txt, (r, i) => ({...r, i, k: mezcla(r.id || ""), lat: num(r.lat), lon: num(r.lon), fk: num(r.fk)}));
    // una tabla que llegó cortada es una falla, no una provincia con menos escuelas: 03 pone en la sección cuántas filas tiene cada una
    const esperadas = +((caja.dataset.n || "").split(",").find(x => x.startsWith(p + ":")) || ":").split(":")[1];
    if ((esperadas && filas.length !== esperadas) || filas.some(r => r.cor === undefined)) throw new Error("tabla incompleta");
    return [topo, filas];
  }).then(x => {
    if (!x || EST.prov !== p) return;
    const [topo, filas] = x;
    EST.filas = filas;
    EST.deps = topojson.feature(topo, topo.objects.departamentos).features.filter(f => f.properties.prov === p);
    EST.nombreDep = Object.fromEntries(EST.deps.map(f => [f.properties.id, f.properties.nombre]));
    $("est-lienzo").removeAttribute("aria-busy");
    estArmar();
    estCargarLeaflet().then(() => { if (EST.prov === p) estMapa(true); }, () => {
      $("est-mapa").innerHTML = `<p class="nota est-sin-mapa">${TP.sinMapa}</p>`;
    });
  }, () => {
    if (EST.prov !== p) return;
    EST.cargando = null;
    $("est-lienzo").removeAttribute("aria-busy");
    const t = TP.noCargo(TP.nom(p));
    $("est-lead").innerHTML = `${t} <button type="button" class="enlace" id="est-reintentar">${TP.reintentar}</button>`; avisar(t);
  });
}
// leyenda, texto, tabla por departamento y nota: cambian con la provincia, con Escuelas u Hospitales y con el nivel
function estArmar() {
  const filas = estVisibles(), esE = EST.capa === "e", nombre = TP.nom(EST.prov);
  const cuenta = c => filas.filter(r => r.cat === c).length;
  const sinPunto = filas.filter(r => r.lat == null).length;
  $("est-ley").innerHTML = EST_CAT[EST.capa].filter(c => cuenta(c[0])).map(c =>
    `<span class="est-cl"><i style="background:var(${c[3]})" aria-hidden="true"></i>${TP.pl(cuenta(c[0]), ...TP.cat[c[0]])}</span>`).join("") +
    (sinPunto ? `<span class="est-cl est-cl-sin">${TP.sinPunto(sinPunto)}</span>` : "");
  const porDep = d3.rollup(filas, v => v.length, r => r.dep);
  const deps = [...new Set([...EST.deps.map(f => f.properties.id), ...porDep.keys()])];
  const top = [...porDep].sort((a, b) => b[1] - a[1] || estDep(a[0]).localeCompare(estDep(b[0])))[0];
  const nivel = TP.nivel(EST.nivel);
  let lead;
  if (!filas.length) lead = TP.ningunoEst(nombre, esE, nivel);
  else if (esE) {
    const rurales = filas.filter(r => r.det === "r").length;
    lead = TP.leadE(nombre, filas.length, nivel, EST_CAT.e.filter(c => cuenta(c[0])).map(c => [c[0], cuenta(c[0])]), rurales,
      deps.length > 1 && top ? [estDep(top[0]), top[1]] : null);
  } else {
    // terapia intensiva se busca en el castellano de la fuente, en los dos idiomas
    const sinH = deps.filter(d => !porDep.get(d)).length, ti = filas.filter(r => /terapia intensiva/i.test(r.det)).length;
    lead = TP.leadH(nombre, filas.length, EST_CAT.h.filter(c => cuenta(c[0])).map(c => [c[0], cuenta(c[0])]), ti, deps.length, sinH);
  }
  $("est-lead").textContent = sinViuda(lead);
  // la tabla por departamento, de mayor a menor
  const filasDep = deps.map(d => ({d, v: filas.filter(r => r.dep === d)})).sort((a, b) => b.v.length - a.v.length || estDep(a.d).localeCompare(estDep(b.d)));
  const cuentas = esE ? [v => v.length, v => v.filter(r => r.niv.includes("p")).length, v => v.filter(r => r.niv.includes("s")).length,
                       v => v.filter(r => r.cat === "priv").length, v => v.filter(r => r.det === "r").length]
    : [v => v.length, v => v.filter(r => r.cat === "prov").length, v => v.filter(r => r.cat === "mun").length,
       v => v.filter(r => !["prov", "mun"].includes(r.cat)).length, v => v.filter(r => /terapia intensiva/i.test(r.det)).length];
  const cols = (esE ? TP.colsE : TP.colsH).map((t, i) => [t, cuentas[i]]);
  const tit = TP.estTabla(nombre, esE, nivel);
  $("est-tabla").innerHTML = `<div class="tabla-desliza" tabindex="0" role="region" aria-label="${esc(TP.tabla(tit))}"><table class="tabla-areas tabla-compara">` +
    `<caption class="solo-lector">${esc(tit)}</caption><thead><tr><th scope="col">${TP.departamento}</th>${cols.map(c => `<th scope="col" class="n">${c[0]}</th>`).join("")}</tr></thead><tbody>` +
    filasDep.map(x => `<tr><th scope="row">${esc(estDep(x.d))}</th>${cols.map(c => `<td class="n">${n0(c[1](x.v))}</td>`).join("")}</tr>`).join("") + `</tbody></table></div>`;
  // la nota: qué se cuenta, de dónde sale y qué se corrigió en esta provincia
  const todas = EST.filas, caja = $("prov-establecimientos"), de = t => todas.filter(r => r.t === t);
  const aprox = de("e").filter(r => r.u === "a").length, sinConf = todas.filter(r => r.u === "c").length;
  const corr = [["p", todas.filter(r => r.cor === "p" || r.cor === "a").length], ["d", todas.filter(r => r.cor === "d").length]].filter(c => c[1]);
  $("est-nota").innerHTML = TP.estNota(nombre, estMes(caja.dataset.padron), estMes(caja.dataset.refes), aprox, corr, sinConf) +
    `<a class="enlace" href="${RAIZ}datos/establecimientos/${EST.prov}.csv" download>${esc(TP.descargar(nombre))}</a>`;
}
// el mapa, una sola vez: los tres fondos, sin los botones de Leaflet (van los del sitio) y sin que la rueda ni un dedo le roben la página
function estCrearMapa() {
  const L = window.L, cont = $("est-mapa");
  // className: de noche, noche.css oscurece los dos mapas claros, y el satélite y sus nombres quedan como son
  const ign = (n, className = "est-claro") => L.tileLayer(`${EST_IGN}${n}@EPSG%3A3857@png/{z}/{x}/{y}.png`, {tms: true, maxZoom: 18, className,
    attribution: `<a href="https://www.ign.gob.ar/">${TP.ign}</a>`});
  EST.fondos = {gris: [ign("mapabase_gris")], color: [ign("capabaseargenmap")],
    satelite: [L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {maxZoom: 18, attribution: TP.imagen}), ign("mapabase_hibrido", "")]};
  // en las pantallas táctiles un dedo sigue bajando la página: se mueve y se acerca con dos dedos
  const tactil = matchMedia("(pointer: coarse)").matches;
  EST.mapa = L.map(cont, {zoomControl: false, scrollWheelZoom: false, dragging: !tactil, tap: false, zoomSnap: .25, minZoom: 3, maxZoom: 18,
    zoomAnimation: !REDUCIR, fadeAnimation: !REDUCIR, markerZoomAnimation: !REDUCIR});
  EST.mapa.attributionControl.setPrefix('<a href="https://leafletjs.com/">Leaflet</a>');
  EST.ren = L.canvas({padding: .3});
  // como en Elecciones por mesa: la rueda acerca solo con Ctrl (o Cmd). Sin Ctrl sigue bajando la página
  cont.addEventListener("wheel", ev => {
    if (!(ev.ctrlKey || ev.metaKey)) return;
    ev.preventDefault();
    EST.mapa.setZoomAround(EST.mapa.mouseEventToContainerPoint(ev), EST.mapa.getZoom() + (ev.deltaY < 0 ? .5 : -.5), {animate: !REDUCIR});
  }, {passive: false});
  EST.tip = L.tooltip({direction: "top", offset: [0, -6], className: "est-tip"});
  EST.mapa.on("zoomend", estBordes);
  estFondo();
}
function estFondo() {
  if (!EST.mapa) return;
  Object.values(EST.fondos).flat().forEach(c => { if (EST.mapa.hasLayer(c)) EST.mapa.removeLayer(c); });
  EST.fondos[EST.fondo].forEach(c => c.addTo(EST.mapa).bringToBack());
}
function estMapa(encuadrar) {
  if (!window.L || !EST.filas || !$("est-mapa").isConnected) return;
  const L = window.L;
  if (!EST.mapa) estCrearMapa();
  if (!EST.capaDeps) EST.capaDeps = L.geoJSON({type: "FeatureCollection", features: EST.deps},
    {interactive: false, style: {color: estColor("--celeste-fuerte"), weight: 1, opacity: .5, fill: false}}).addTo(EST.mapa);
  EST.capaPuntos?.remove();
  const color = Object.fromEntries(EST_CAT[EST.capa].map(c => [c[0], estColor(c[3])]));
  const r = EST.capa === "e" ? 3.5 : 5.5, capa = L.layerGroup();
  EST.marcas = new Map();
  estVisibles().filter(f => f.lat != null).sort((a, b) => a.k - b.k).forEach(f => {
    const m = L.circleMarker([f.lat, f.lon], {renderer: EST.ren, radius: r, color: "#fff", weight: 0, fillColor: color[f.cat] || estColor("--ink"), fillOpacity: .95});
    m.on("mouseover", () => { EST.tip.setLatLng(m.getLatLng()).setContent(`<b>${esc(f.nombre)}</b><br>${esc(f.loc)}`); EST.mapa.openTooltip(EST.tip); })
      .on("mouseout", () => EST.mapa.closeTooltip(EST.tip))
      .on("click", () => estElegir(f, false));
    EST.marcas.set(f, m); capa.addLayer(m);
  });
  EST.capaPuntos = capa.addTo(EST.mapa);
  if (encuadrar) estEncuadrar(false);
  EST.bordes = null; estBordes(); estMarcar();
  $("est-mapa").setAttribute("aria-label", TP.mapaNombre(TP.nom(EST.prov), EST.marcas.size, EST.capa === "e"));
}
const estEncuadrar = anima => { if (EST.mapa && EST.capaDeps) EST.mapa.fitBounds(EST.capaDeps.getBounds(), {padding: [8, 8], animate: anima}); };
// los puntos crecen al acercar (a nivel de calle quedaban chicos), y el borde blanco los separa cuando hay lugar: con el mapa alejado, en el
// conurbano, los bordes juntos tapaban las escuelas
function estBordes() {
  if (!EST.mapa || !EST.capaPuntos) return;
  const z = EST.mapa.getZoom(), w = EST.capa === "h" || z >= 11 ? 1 : 0;
  const r = (EST.capa === "e" ? 3.5 : 5.5) * (z >= 14 ? 1.7 : z >= 11 ? 1.3 : z < 7 ? .75 : 1);
  if (EST.bordes === `${EST.capa}${w}${r}`) return;
  EST.bordes = `${EST.capa}${w}${r}`;
  EST.capaPuntos.eachLayer(m => { m.setStyle({weight: w}); m.setRadius(r); });
  estMarcar();
}
function estMarcar() {
  EST.anillo?.remove(); EST.anillo = null;
  const m = EST.elegido && EST.marcas?.get(EST.elegido);
  if (m) EST.anillo = window.L.circleMarker(m.getLatLng(), {renderer: EST.ren, radius: m.getRadius() + 4, color: estColor("--rojo"), weight: 2.5,
    fill: false, interactive: false}).addTo(EST.mapa);
}
function estBuscar() {
  const q = estNorm($("est-q").value.trim()), caja = $("est-resultados");
  if (q.length < 2 || !EST.filas) { caja.innerHTML = ""; return; }
  const hay = EST.filas.filter(r => estNorm(`${r.nombre} ${r.loc} ${r.dom}`).includes(q));
  caja.innerHTML = `<p class="est-cuantos" role="status">${TP.coinciden(hay.length)}</p>` +
    hay.slice(0, 15).map(r => `<button type="button" class="enlace" data-i="${r.i}">${esc(r.nombre)}</button><span class="est-r-det">${esc(estTipo(r))}. ${esc(r.loc)}</span>`).join("");
}
function estElegir(r, acercar) {
  if (r.t !== EST.capa) $("est-capa").querySelector(`button[data-m="${r.t}"]`).click();
  if (r.t === "e" && EST.nivel && !r.niv.includes(EST.nivel)) $("est-nivel").querySelector('button[data-m=""]').click();
  EST.elegido = r;
  const f = $("est-ficha"), nota = estNotaPunto(r);
  f.innerHTML = `<p class="est-f-nom">${esc(r.nombre)}</p><p>${esc(estTipo(r))}.</p><p>${esc([r.dom, r.loc].filter(Boolean).join(", "))}. ${esc(TP.departamentoDe(estDep(r.dep)))}</p>` +
    (nota ? `<p class="est-f-nota">${esc(nota)}</p>` : "") + `<button type="button" class="enlace" data-cerrar>${TP.cerrar}</button>`;
  f.hidden = false;
  const m = EST.marcas?.get(r);
  if (m && acercar) EST.mapa.setView(m.getLatLng(), Math.max(EST.mapa.getZoom(), 15), {animate: !REDUCIR});
  estMarcar();
}
/* El menú de la página de provincia (5 de noviembre de 2026, pedido del autor). Lo escribe el constructor (perfil_menu en 03): acá se esconde lo
   que no se ve con la provincia elegida, los títulos se copian de las secciones para que digan lo mismo, se marca lo que se está viendo y, en
   pantallas chicas, se abre y se cierra. Lo que se está viendo es la sección que cruza una línea a un cuarto de la pantalla */
(() => {
  const nav = document.getElementById("perfil-indice"), contenido = document.querySelector(".prov-contenido");
  if (!nav || !contenido) return;
  const btn = nav.querySelector(".pi-btn"), actual = nav.querySelector(".pi-actual"), listas = nav.querySelector(".pi-listas"), enlaces = [...nav.querySelectorAll(".pi-listas a")];
  const destino = a => document.getElementById(a.getAttribute("href").slice(1));
  // la historia no se esconde entera: están las de las 24, y se ve la de la provincia elegida
  const titulo = d => !d || d.hidden ? null : d.id === "prov-historia" ? d.querySelector(".ph:not([hidden]) h2") : d.querySelector("h2");
  const marcar = a => {
    enlaces.forEach(x => { if (x === a) x.setAttribute("aria-current", "true"); else x.removeAttribute("aria-current"); });
    actual.textContent = a ? a.textContent : "";
    // si el menú no entra en la pantalla, lo marcado queda a la vista. Sin mover la página: solo su propio desplazamiento
    if (a && nav.scrollHeight > nav.clientHeight) nav.scrollTop = a.offsetTop - nav.clientHeight / 2;
  };
  const sincronizar = () => {
    enlaces.forEach(a => {
      const h = titulo(destino(a));
      a.closest("li").hidden = !h;
      if (h && a.textContent !== h.textContent) a.textContent = h.textContent;
    });
    nav.querySelectorAll("ul").forEach(ul => { ul.hidden = !ul.querySelector("li:not([hidden])"); });
    const marcado = nav.querySelector('a[aria-current="true"]');
    if (marcado) marcar(marcado.closest("li").hidden ? null : marcado);
  };
  let pendiente = false;
  new MutationObserver(() => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => { pendiente = false; sincronizar(); });
  }).observe(contenido, {subtree: true, childList: true, attributes: true, attributeFilter: ["hidden"]});
  sincronizar();
  const vigiladas = new Map(enlaces.map(a => [destino(a), a]).filter(([d]) => d));
  const adentro = new Set();
  const vigia = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) adentro.add(e.target); else adentro.delete(e.target); });
    // si la línea cae en el espacio entre dos secciones, sigue marcada la anterior
    const a = enlaces.filter(x => adentro.has(destino(x))).pop();
    if (a) marcar(a);
  }, {rootMargin: "-25% 0px -74% 0px"});
  vigiladas.forEach((a, d) => vigia.observe(d));
  const abrir = si => { btn.setAttribute("aria-expanded", si); nav.classList.toggle("abierto", si); };
  const abierto = () => btn.getAttribute("aria-expanded") === "true";
  btn.addEventListener("click", () => abrir(!abierto()));
  listas.addEventListener("click", ev => { if (ev.target.closest("a")) abrir(false); });
  nav.addEventListener("keydown", ev => { if (ev.key === "Escape" && abierto()) { abrir(false); btn.focus(); } });
  nav.addEventListener("focusout", ev => { if (ev.relatedTarget && !nav.contains(ev.relatedTarget)) abrir(false); });
  document.addEventListener("click", ev => { if (abierto() && !nav.contains(ev.target)) abrir(false); });
})();
function pintarPanel(animar) {
  const nombre = NOMBRES[prov] && TP.nom(prov);
  pintarDestaca();
  pintarCompara();
  pintarPuestos();
  pintarCensos();
  pintarEmpresas();
  pintarEstablecimientos();
  const pie = $("prov-pie"); if (pie) pie.hidden = !nombre;
  // el título de la pestaña lleva el nombre de la provincia, también al compartir el enlace (etapa 6 del plan de mejora)
  if (PAGINA === "provincia") document.title = nombre ? TP.pestana(nombre) : TITULO_INICIAL;
  cambiarTexto($("prov-titulo-txt"), TP.titulo(nombre), animar);
  const pb = $("prov-band"), nueva = nombre ? bandera(prov, "grande") : "";
  if (pb.innerHTML !== nueva) { pb.innerHTML = nueva; if (animar && !REDUCIR && nueva) pb.animate([{opacity: 0}, {opacity: 1}], {duration: DUR_C, easing: "ease-out"}); }
  // el título del grupo de la capital lleva su nombre
  const capF = T.capitales.find(r => r.codigo_indec === prov), capT = document.querySelector("#pg-capital-t span");
  if (capT) capT.textContent = TP.capital(capF && capF.territorio, prov === "02");
  grilla.querySelectorAll(".dp").forEach(el => {
    const c = PERFIL[+el.dataset.i], fila = c.d.find(d => d.codigo_indec === prov);
    const orden = [...c.d].sort((a, b) => b[c.k] - a[c.k]).findIndex(d => d.codigo_indec === prov) + 1;
    // sin provincia elegida y sin total del país (los turistas extranjeros), la tarjeta invita a elegir una, en letra de texto y no de cifra:
    // "Elegí una" con la letra del número se leía como un valor, seguido de "cada 1.000 habitantes" (auditoría del 22 de octubre de 2026)
    const invita = !fila && c.pais == null;
    el.querySelector(".dp-num").classList.toggle("invita", invita);
    cambiarTexto(el.querySelector(".dp-num"), fila ? c.f(fila[c.k]) : invita ? TP.invita : c.f(c.pais), animar);
    const vz = fila && c.veces && c.pais != null ? TP.veces(fila[c.k], c.pais, c.veces === "debajo") : "";
    el.querySelector(".dp-pos").textContent = fila ? TP.posicion(c.cap ? TP.capitales(orden, c.d.length) : puestoTxt(orden, c.d.length), c.pais == null ? null : c.f(c.pais), vz,
      c.ocde == null ? null : c.f(c.ocde)) : c.pais == null ? TP.sinTotal : nombre ? TP.sinDatoProv(nombre) : TP.totalPais;
    el.querySelector(".dp-aclara").textContent = fila ? notaDist(c, prov) : "";
    const punto = d3.select(el).select("circle.elegida");
    if (!fila) { punto.attr("opacity", 0); return; }
    // el punto viaja de la provincia anterior a la nueva
    (animar && !REDUCIR && punto.attr("opacity") === "1" ? punto.transition().duration(DUR_G).ease(EASE) : punto)
      .attr("cx", c.x(fila[c.k])).attr("opacity", 1);
  });
}

// el pie del perfil (plan de mejora, etapa 6, punto 8, 24 de noviembre de 2026): las cifras de las tarjetas de la provincia en un CSV, con su puesto,
// el valor del país y la dirección de la ficha de donde sale cada una, y la cita de la página
function perfilCSV() {
  const q = v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
  const tema = Object.fromEntries(PERFIL_GRUPOS), orden_g = PERFIL_GRUPOS.map(([g]) => g);
  // en el orden de los temas de la página
  const filas = [...PERFIL].sort((a, b) => orden_g.indexOf(a.g) - orden_g.indexOf(b.g)).map(c => {
    const fila = c.d.find(d => d.codigo_indec === prov);
    if (!fila) return null;
    const orden = [...c.d].sort((a, b) => b[c.k] - a[c.k]).findIndex(d => d.codigo_indec === prov) + 1;
    const pag = UBIC[c.id] || UBIC[(SITIO.alias || {})[c.id]] || "";
    return [TP.grupo(c.g, tema[c.g]), c.lab, c.det, fila[c.k], c.pais ?? "", orden, c.d.length, pag ? new URL(urlPagina(pag, "#" + c.id), location.href).href : ""];
  }).filter(Boolean);
  return [TP.csvCols, ...filas].map(f => f.map(q).join(",")).join("\n") + "\n";
}
document.getElementById("prov-csv")?.addEventListener("click", () => {
  if (!prov) return;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["﻿" + perfilCSV()], {type: "text/csv;charset=utf-8"}));
  a.download = `datina_perfil_${(urlProv(prov) || prov).replace("provincia-", "")}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  avisar(TP.descargado);
});
document.getElementById("prov-citar")?.addEventListener("click", async ev => {
  if (!prov) return;
  // el botón se guarda antes de esperar al portapapeles: después de un await, currentTarget ya no es el botón
  const b = ev.currentTarget, hoy = new Date();
  const cita = TP.cita(TP.nom(prov), new URL(urlProv(prov), location.href).href, hoy);
  let ok = false;
  try { await navigator.clipboard.writeText(cita); ok = true; } catch (_) {}
  b.textContent = ok ? TP.citaOk : TP.citaMal;
  avisar(ok ? TP.citaOk : TP.citaMal);
  clearTimeout(b._t); b._t = setTimeout(() => { b.textContent = TP.citar; }, 1800);
});
// los dos dibujos que corre datina.js: redibujar() (al cargar y al cambiar el ancho) y repintarProv() (al elegir otra provincia)
PERFIL_PROV.tiras = tiras;
PERFIL_PROV.pintar = pintarPanel;
};
