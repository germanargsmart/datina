// Parte de datina.js que usa solo migraciones.html (Migraciones): los textos y los gráficos de sus fichas. Plan técnico, fase 5 (25 de noviembre
// de 2026): 03_construir_sitio.py la publica en sitio/partes/migraciones.js, achicada como datina.js, y solo esa página la pide, antes de datina.js.
// Acá solo se anota: datina.js la corre con parte("migraciones") antes de cambiarVista, después de todos los gráficos del núcleo, así que tiene a
// mano todo lo que datina.js definió antes. Lleva, en el orden en que estaban, las entradas de esta página que estaban en los objetos grandes
// de datina.js (DIB, MED, TABLA_PROPIA, las notas de TX que no lee la lupa y, si hay, las de LEAD que no usa ningún texto del núcleo),
// dentro de un Object.assign, o de textosParte para los textos (los suma a TX y los escribe en su lugar), y los nombres que solo usan
// ellas. Quedan en datina.js los textos que la lupa lee de TX en todas las páginas (los que nombra el índice del sitio, con los de LEAD
// que usan) y lo que leen otras páginas. Lo que se declara acá adentro queda para esta parte.
window.DATINA_PARTES = window.DATINA_PARTES || {};
window.DATINA_PARTES["migraciones"] = () => {
// los textos de los gráficos de esta página (rótulos, cuadros al pasar el mouse y los textos que escribe un dibujo): en inglés,
// scripts/en/partes/migraciones.js los reemplaza por los suyos, con las mismas claves (docs/roadmap/INGLES.md). Los nombres de países y
// nacionalidades se filtran y se ordenan en castellano, como vienen en las tablas: pais() y nac() los cambian solo para mostrarlos
const milEje = v => v >= 1e3 ? n0(v / 1e3) + " mil" : n0(v);
const L = TXP.migraciones = {
  // con una provincia elegida, en los mapas
  rango: (lo, hi, k, k10) => `En ${NOMBRES[prov]}, la parte de la población ${{pct_otro_pais: "nacida en otro país", pct_otra_provincia: "nacida en otra provincia"}[k]} ` +
    `va de ${pct(lo[k])} en ${lo.departamento} a ${pct(hi[k])} en ${hi.departamento}` + (k10 ? `, entre los departamentos de ${n0(MGP.min_pob)} habitantes o más.` : "."),
  pais: p => p,
  nac: n => n,
  nacCorto: n => n.replace(/ \(\d+ nacionalidades\)/, ""),
  milEje,
  refTip: d => `<b>${d.territorio}</b><br>${n0(d.solicitudes)} solicitudes en ${MGR.anio}<br>${pct(d.pct)} del total`,
  refugiadas: "Personas refugiadas", refugiadasCorto: "Refugiadas", solicitantes: "Solicitantes de asilo", solicitantesCorto: "Solicitantes",
  solicitudes: "Solicitudes", uSolicitudes: "solicitudes",
  // la vista por provincia y por país de las personas nacidas en otro país
  noDeclaro: fp => ` El ${pct(fp.pct_pais_no_declarado)} no declaró su país de nacimiento.`,
  mapaOtroPais: "Nacidos en otro país",
  mapaExtra: r => (r && r.primer_pais ? `<br>Origen más frecuente: ${r.primer_pais}<br>${pct(r.pct_primer_pais)} de quienes declararon su país` : "") +
    (r && r.pct_no_declarado > 20 ? `<br>No declaró su país: ${pct(r.pct_no_declarado)}` : ""),
  // con una provincia elegida, el gráfico muestra sus países: el texto lo dice primero
  paisesProv: (fp, filas, nd, txt) => `En ${fp.territorio}, los países de nacimiento más frecuentes de las personas nacidas en otro país eran ` +
    `${lista(filas.slice(0, 3).map(r => `${r.pais} (${pct(r.pct)})`))}, según el Censo 2022.${nd} En todo el país: ` + inicialMin(txt.replace(/, según el Censo\./, ".")),
  paisesTip: (d, fp) => `<b>${d.territorio}</b><br>${n0(d.personas)} personas<br>${pct(d.pct)} de las nacidas en otro país${fp ? " que vivían en " + fp.territorio : ""}`,
  otroPaisProv: (fp, nd) => ` En ${fp.territorio}, el ${pct(fp.pct_otro_pais)}${conVeces(fp.pct_otro_pais, MGC.pct)}: ${n0(fp.en_otro_pais)} personas, sobre todo de ${fp.primer_pais}.${nd}`,
  paisRef: v => `País ${n1(v)}`,
  provTip: d => `<b>${d.territorio}</b><br>${pct(d.pct_otro_pais)} de la población<br>${n0(d.en_otro_pais)} personas<br>País más frecuente: ${d.primer_pais}`,
  // dónde nacieron
  mapaOtraProv: "Nacidos en otra provincia",
  enLaProvincia: "En la provincia", enOtraProvincia: "En otra provincia", enOtroPais: "En otro país",
  internaProv: fp => ` En ${fp.territorio}, el ${pct(fp.pct_otra_provincia)} había nacido en otra provincia y el ${pct(fp.pct_otro_pais)}, en otro país.`,
  todoElPais: "Todo el país",
  // los censos
  otroPais: "Nacidos en otro país", otroPaisCorto: "Otro país", limitrofes: "Nacidos en países limítrofes", limitrofesCorto: "Limítrofes",
  // las residencias
  permanentes: "Permanentes", temporarias: "Temporarias",
  radTip: d => `<b>${d.territorio}</b><br>${n0(d.total)} residencias en ${MGD.anio}<br>${n0(d.permanentes)} permanentes y ${n0(d.temporarias)} temporarias<br>` +
    `${pct(d.pct)} del total`,
  radEje: v => n0(v / 1e3) + " mil",
  uResidencias: "residencias otorgadas",
  // los argentinos en otro país
  argTip: d => `<b>${d.territorio}</b><br>${n0(d.personas)} personas en ${MGO.anio}<br>${pct(d.pct)} del total<br>En ${MGO.desde}, ${n0(d.inicio)}`,
  argEje: v => v === 0 ? "0" : n1(v / 1e6) + " M",
  nacidosArg: "Nacidos en la Argentina", nacidosArgCorto: "Personas",
};
// en los mapas de Migraciones, con una provincia elegida: de dónde a dónde va el valor entre sus departamentos de 10.000 habitantes o más
// (si tiene menos de dos, entre todos)
const rangoDep = (filas, k) => {
  const enP = filas.filter(r => r.codigo_indec === prov), grandes = enP.filter(r => r.poblacion_vp >= MGP.min_pob), base = grandes.length > 1 ? grandes : enP;
  if (base.length < 2) return "";
  const hi = base.reduce((p, q) => q[k] > p[k] ? q : p), lo = base.reduce((p, q) => q[k] < p[k] ? q : p);
  return L.rango(lo, hi, k, base === grandes && grandes.length < enP.length);
};
textosParte({
  "refugio-nota": `Solicitudes de reconocimiento de la condición de persona refugiada presentadas cada año ante la ` +
    `CONARE, que decide quién es reconocida como refugiada, y personas reconocidas, según sus estadísticas de ${MGR.anio}. La CONARE las publica solo ` +
    `en PDF: el sitio copia sus cuadros. Las cifras de ACNUR son las personas refugiadas y solicitantes de asilo que vivían en el país a fin de cada ` +
    `año, que informa cada gobierno: no se suman a las solicitudes, que son trámites de cada año. ACNUR cuenta aparte a las otras personas que ` +
    `necesitan protección internacional, que no figuran como refugiadas ni como solicitantes de asilo.`,
  "nacidos-otro-pais-nota": `Personas que vivían en viviendas particulares y nacieron en ` +
    `otro país, según el Censo 2022 del INDEC, como parte de toda la población en viviendas particulares de cada provincia. Es el primer censo de derecho: ` +
    `cuenta a cada persona donde vive habitualmente. El país de nacimiento es el que declaró cada persona, y el ${pct(MGC.no_declarado_pct)} no lo declaró ` +
    `(en algunas provincias, muchas más: el texto lo aclara cuando pasa de la quinta parte). Con una provincia elegida, la vista por país muestra los de ` +
    `esa provincia. El mapa usa los cuadros de cada provincia, con un dato por departamento, partido o comuna: al pasar el mouse muestra también el ` +
    `origen más frecuente entre quienes declararon su país, donde lo declararon al menos 100 personas. El RENAPER identifica más personas nacidas en ` +
    `otro país porque cuenta los DNI con el domicilio declarado: está más abajo, en la ficha del RENAPER.`,
  "migracion-interna-nota": `Personas que vivían en viviendas particulares según dónde nacieron: en la ` +
    `misma provincia, en otra provincia o en otro país, según el Censo 2022 del INDEC. Cuenta dónde nació cada persona y dónde vive, no cuándo se mudó ni ` +
    `cuántas veces. El mapa usa los cuadros de cada provincia, con un dato por departamento, partido o comuna, y divide a los departamentos en cinco ` +
    `grupos del mismo tamaño.`,
  "migracion-historia-nota": `Personas nacidas en otro país como parte de la población total de ` +
    `cada censo nacional. Hasta 2001, según el INDEC (Aquí se cuenta, número 12, 2004), y en 2010 y 2022, según la publicación del Censo 2022 sobre ` +
    `migraciones. Los nacidos en países limítrofes (Bolivia, Brasil, Chile, Paraguay y Uruguay) hasta 2001 son los de esa publicación del INDEC, y los de ` +
    `2022 los calcula el sitio con el cuadro de países de nacimiento del Censo 2022, sobre la población en viviendas particulares. Para 2010 no hay un dato ` +
    `publicado con la misma definición. Hasta 2001 los censos contaban a cada persona donde pasó la noche del censo, y el de 2022, donde vive habitualmente.`,
  "radicaciones-nota": `Trámites de residencia resueltos a favor por la Dirección Nacional de Migraciones, ` +
    `por año y nacionalidad. Cuenta trámites, no personas: alguien puede recibir una residencia temporaria un año y la permanente otro. La residencia ` +
    `permanente es para quien quiere establecerse en el país, y la temporaria, para quien viene por un tiempo, por ejemplo a trabajar o a estudiar. ` +
    `Las personas de los países del Mercosur y asociados tienen un trámite propio por nacionalidad. No hay datos por provincia.`,
  "argentinos-exterior-nota": `Estimación de la División de Población de las Naciones Unidas ` +
    `(International Migrant Stock), a mediados de cada año, con los censos y los registros de cada país de destino: no es un conteo. En la mayoría de los ` +
    `países cuenta a las personas nacidas en la Argentina, y en algunos, a las de nacionalidad argentina. No es comparable con las cifras de los censos ` +
    `del país. La lista de destinos no incluye las Islas Malvinas.`,
  "extranjeros-nota": `Personas nacidas en otro país identificadas por el RENAPER, según la provincia del domicilio que declararon en su DNI: es un registro de domicilios declarados, no un conteo de quienes viven en cada provincia, y puede tener domicilios desactualizados. No incluye a quienes viven en el país sin DNI argentino. La población es la proyección del INDEC para ${R.anio_pob_ficha.extranjeros_provincias}, el año del corte.`,
});
Object.assign(DIB, {
  extranjeros: a => barrasH(G("extranjeros"), {anim:a, data: T.extranjeros_provincias, k:"cada_100", ref: nv.xt_pais, refLab: L.paisRef(nv.xt_pais), vf: n1, af: n0}),
});
Object.assign(MED, {
  refugio: "anio",
  "nacidos-otro-pais": "prov",
  "migracion-interna": "prov",
  radicaciones: "anio",
  "argentinos-exterior": "anio",
});
Object.assign(DIB, {
  // refugio (etapa 26): solicitudes por año, por nacionalidad en el último año, o personas refugiadas y solicitantes de asilo en el país
  refugio: conTablas("refugio", () => ({nacionalidad: ["refugio_nacionalidades"], acnur: ["refugio_acnur"]})[MED.refugio] || [], a => {
    const v = MED.refugio, el = G("refugio");
    $t("refugio").textContent = LEAD.refugio(v);
    if (v === "nacionalidad") return barrasH(el, {anim: a, data: T.refugio_nacionalidades.map((r, i) => ({codigo_indec: "n" + i, territorio: L.nac(r.nacionalidad),
      solicitudes: r.solicitudes, pct: r.pct})), k: "solicitudes", vf: n0, af: n0, l: 236, lAngosto: 150,
      corto: d => L.nacCorto(d.territorio), tip: L.refTip});
    if (v === "acnur") return lineas(el, {anim: a, data: T.refugio_acnur, x: "anio", y0: 0, vf: n0, yf: n0,
      series: [{k: "refugiados", lab: L.refugiadas, corto: L.refugiadasCorto, c: NAR}, {k: "solicitantes", lab: L.solicitantes, corto: L.solicitantesCorto, c: FRI}]});
    columnasApiladas(el, {anim: a, data: T.refugio_solicitudes, vf: n0, af: n0, unidad: L.uSolicitudes,
      claves: [{k: "solicitudes", lab: L.solicitudes, c: css("--celeste-fuerte")}]});
  }),
  // personas nacidas en otro país (etapa 25, Censo 2022): por provincia, o los países de nacimiento del país o de la provincia elegida
  "nacidos-otro-pais": conTablas("nacidos-otro-pais", () => ({pais: ["nacidos_otro_pais_paises"], mapa: ["migraciones_departamentos"]})[MED["nacidos-otro-pais"]] || [], a => {
    const v = MED["nacidos-otro-pais"], el = G("nacidos-otro-pais"), fp = T.nacidos_otro_pais_provincias.find(r => r.codigo_indec === prov);
    let txt = LEAD["nacidos-otro-pais"](v);
    const nd = fp && fp.pct_pais_no_declarado > 20 ? L.noDeclaro(fp) : "";
    if (v === "mapa") {
      const filas = T.migraciones_departamentos, porDep = Object.fromEntries(filas.map(r => [r.codigo_dep, r]));
      $t("nacidos-otro-pais").textContent = (fp ? rangoDep(filas, "pct_otro_pais") + " " : "") + txt;
      // el cuadro va en dos renglones cortos: no corta las líneas y en el celular no entraría en uno
      return mapaDep(el, {anim: a, filas, k: "pct_otro_pais", nombre: L.mapaOtroPais, vf: pct, extra: id => L.mapaExtra(porDep[id])});
    }
    if (v === "pais") {
      const cod = fp ? prov : "00", filas = T.nacidos_otro_pais_paises.filter(r => r.codigo_indec === cod && r.pais !== "País no declarado");
      // con una provincia elegida, el gráfico muestra sus países: el texto lo dice primero
      if (fp) txt = L.paisesProv(fp, filas.map(r => ({...r, pais: L.pais(r.pais)})), nd, txt);
      $t("nacidos-otro-pais").textContent = txt;
      barrasH(el, {anim: a, data: filas.map((r, i) => ({codigo_indec: "p" + i, territorio: L.pais(r.pais), personas: r.personas, pct: r.pct})), k: "personas",
        vf: n0, af: L.milEje, l: 150, lAngosto: 118, cambiaConProv: true, tip: d => L.paisesTip(d, fp)});
      return;
    }
    if (fp && fp.territorio !== MGC.top[0] && !MGC.bajos[0].includes(fp.territorio)) txt += L.otroPaisProv(fp, nd);
    $t("nacidos-otro-pais").textContent = txt;
    barrasH(el, {anim: a, data: T.nacidos_otro_pais_provincias.filter(r => r.codigo_indec !== "00"), k: "pct_otro_pais", vf: n1, af: n0, ref: MGC.pct,
      refLab: L.paisRef(MGC.pct), anota: true, tip: L.provTip});
  }),
  // dónde nacieron las personas que viven en cada provincia (etapa 25, Censo 2022)
  "migracion-interna": conTablas("migracion-interna", () => MED["migracion-interna"] === "mapa" ? ["migraciones_departamentos"] : [], a => {
    const fp = T.nacidos_otro_pais_provincias.find(r => r.codigo_indec === prov), mapa = MED["migracion-interna"] === "mapa";
    $("migracion-interna-ley").hidden = mapa;
    if (mapa) {
      $t("migracion-interna").textContent = (fp ? rangoDep(T.migraciones_departamentos, "pct_otra_provincia") + " " : "") +
        LEAD["migracion-interna"]("mapa");
      return mapaDep(G("migracion-interna"), {anim: a, filas: T.migraciones_departamentos, k: "pct_otra_provincia", nombre: L.mapaOtraProv, vf: pct});
    }
    const cl = [{k: "pct_la_provincia", lab: L.enLaProvincia, c: "#1F5E97"}, {k: "pct_otra_provincia", lab: L.enOtraProvincia, c: "#74ACDF", texto: "#18212B"},
      {k: "pct_otro_pais", lab: L.enOtroPais, c: "#F6B40E", texto: "#18212B"}];
    leyenda("migracion-interna-ley", cl);
    let txt = LEAD["migracion-interna"]();
    if (fp && fp.territorio !== MGC.otra_top[0] && !MGC.otra_bajos[0].includes(fp.territorio)) txt += L.internaProv(fp);
    $t("migracion-interna").textContent = txt;
    const pais = T.nacidos_otro_pais_provincias.find(r => r.codigo_indec === "00");
    apiladasH(G("migracion-interna"), {anim: a, claves: cl, data: [{...pais, territorio: L.todoElPais},
      ...T.nacidos_otro_pais_provincias.filter(r => r.codigo_indec !== "00").sort((p, q) => q.pct_la_provincia - p.pct_la_provincia)]});
  }),
  // personas nacidas en otro país en cada censo nacional (etapa 25)
  "migracion-historia": a => lineas(G("migracion-historia"), {anim: a, data: T.migracion_censos, x: "anio", y0: 0, vf: pct, yf: v => n0(v) + "%",
    series: [{k: "nacidos_otro_pais_pct", lab: L.otroPais, corto: L.otroPaisCorto, c: NAR},
      {k: "limitrofes_pct", lab: L.limitrofes, corto: L.limitrofesCorto, c: FRI}]}),
  // residencias otorgadas por la Dirección Nacional de Migraciones (etapa 25): por año, o por nacionalidad en el último año
  radicaciones: conTablas("radicaciones", () => MED.radicaciones === "nacionalidad" ? ["radicaciones_nacionalidad"] : [], a => {
    const v = MED.radicaciones, el = G("radicaciones"), cl = [{k: "permanentes", lab: L.permanentes, c: NAR}, {k: "temporarias", lab: L.temporarias, c: css("--celeste")}];
    $t("radicaciones").textContent = LEAD.radicaciones(v);
    leyenda("radicaciones-ley", cl);
    $("radicaciones-ley").hidden = v !== "anio";
    if (v === "nacionalidad") {
      const filas = T.radicaciones_nacionalidad.filter(r => r.anio === MGD.anio && r.nacionalidad !== "Otras nacionalidades").slice(0, 12);
      return barrasH(el, {anim: a, data: filas.map((r, i) => ({codigo_indec: "n" + i, territorio: L.nac(r.nacionalidad), total: r.total, permanentes: r.permanentes,
        temporarias: r.temporarias, pct: r.pct})), k: "total", vf: n0, af: L.milEje, l: 150, lAngosto: 118, tip: L.radTip});
    }
    columnasApiladas(el, {anim: a, data: T.radicaciones_anual, vf: n0, af: L.radEje, unidad: L.uResidencias, cadaTick: 1, claves: cl});
  }),
  // personas nacidas en la Argentina que viven en otro país (etapa 25, Naciones Unidas): por año, o por país de destino
  "argentinos-exterior": conTablas("argentinos-exterior", () => MED["argentinos-exterior"] === "pais" ? ["argentinos_exterior_destinos"] : [], a => {
    const v = MED["argentinos-exterior"], el = G("argentinos-exterior");
    $t("argentinos-exterior").textContent = LEAD["argentinos-exterior"](v);
    if (v === "pais") return barrasH(el, {anim: a, data: T.argentinos_exterior_destinos.slice(0, 12).map((r, i) => ({codigo_indec: "d" + i, territorio: L.pais(r.pais),
      personas: r.personas, inicio: r.personas_inicio, pct: r.pct})), k: "personas", vf: n0, af: L.milEje, l: 150, lAngosto: 118, tip: L.argTip});
    lineas(el, {anim: a, data: T.argentinos_exterior, x: "anio", y0: 0, vf: n0, yf: L.argEje,
      series: [{k: "personas", lab: L.nacidosArg, corto: L.nacidosArgCorto, c: NAR}]});
  }),
});
};
