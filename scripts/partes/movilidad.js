// Parte de datina.js que usa solo movilidad.html (Movilidad): los textos y los gráficos de sus fichas. Plan técnico, fase 5 (25 de noviembre
// de 2026): 03_construir_sitio.py la publica en sitio/partes/movilidad.js, achicada como datina.js, y solo esa página la pide, antes de datina.js.
// Acá solo se anota: datina.js la corre con parte("movilidad") antes de cambiarVista, después de todos los gráficos del núcleo, así que tiene a
// mano todo lo que datina.js definió antes. Lleva, en el orden en que estaban, las entradas de esta página que estaban en los objetos grandes
// de datina.js (DIB, MED, TABLA_PROPIA, las notas de TX que no lee la lupa y, si hay, las de LEAD que no usa ningún texto del núcleo),
// dentro de un Object.assign, o de textosParte para los textos (los suma a TX y los escribe en su lugar), y los nombres que solo usan
// ellas. Quedan en datina.js los textos que la lupa lee de TX en todas las páginas (los que nombra el índice del sitio, con los de LEAD
// que usan) y lo que leen otras páginas. Lo que se declara acá adentro queda para esta parte.
window.DATINA_PARTES = window.DATINA_PARTES || {};
window.DATINA_PARTES["movilidad"] = () => {
// los textos de los gráficos de esta página: en inglés, scripts/en/partes/movilidad.js los reemplaza por los suyos, con las mismas claves
// (docs/roadmap/INGLES.md)
const L = TXP.movilidad = {
  marzo: "Marzo de 2020, antes del aislamiento", marzoCorto: "Marzo de 2020", trenesMarzo: "Trenes, marzo de 2020", trenesMarzoCorto: "Trenes, marzo 2020",
  tarjetas: "Tarjetas", trenes: "Trenes", subtes: "Subtes", autos: "Autos", motos: "Motos", todoElPais: "Todo el país",
  millones2: v => n2(v / 1e6) + " M", millones1: v => n1(v / 1e6) + " M", miles: v => n0(v / 1e3) + " mil",
  mes: d => { const [y, m] = d.periodo.split("-"); return `${MESES[+m - 1]} ${y}`; }, mesPer,
  pais: v => `País ${v}`, nomProv: t => t,
  // lo que se suma al texto con una provincia elegida, en las vistas año por año y mes a mes
  enProv: (t, v, cuando) => ` En ${t}, ${n0(v)} pesos en ${cuando}.`,
  combTip: (d, p) => `<b>${d.territorio}</b><br>${n0(d[p])} pesos por litro<br>${n0(d[p + "_estaciones"])} estaciones<br>En ${CB.mes_antes}: ${n0(d[p + "_antes"])}`,
};
textosParte({
  "sube-nota": `Cantidad de tarjetas distintas que registraron al menos un viaje en el día. Se toma la mediana de los días hábiles de cada mes, así los feriados o paros no bajan el valor del mes. En ${su.mes} se usaron por día ${n1(su.colectivo_millones)} millones de tarjetas en colectivo, ${n0(su.tren_miles)} mil en tren y ${n0(su.subte_miles)} mil en subte (una tarjeta que combina modos cuenta en cada uno). La SUBE funciona en el AMBA y en decenas de ciudades del interior. No incluye ciudades con sistemas de pago propios. Cuenta tarjetas y no pasajeros: quien paga con tarjeta bancaria, celular o QR, donde se puede, no aparece. ` +
    (su.faltan.length ? `La fuente no publica ningún día de ${su.faltan.join(" ni de ")}: el gráfico deja el hueco. ` : "") +
    (su.lancha_salto ? `Desde ${su.lancha_salto} la cantidad de tarjetas en lanchas de la serie se multiplica de un mes a otro, y la fuente no explica por qué. ` : "") +
    `Último día disponible en la fuente: ${su.ultimo_dia}.`,
  // la cifra destacada ya dice las tarjetas en trenes: el texto empieza por los subtes
  "sube-modos": `En ${su.mes}, en un día hábil típico se usaron ${n0(su.subte_miles)} mil tarjetas SUBE en subtes. En los primeros días hábiles de marzo de 2020, antes del aislamiento, eran ${n0(su.tren_pre_miles)} mil en trenes y ${n0(su.subte_pre_miles)} mil en subtes. ` +
    `Frente a entonces, los trenes tienen ${pct(Math.abs(su.tren_vs_pre))} ${su.tren_vs_pre < 0 ? "menos" : "más"} tarjetas y los colectivos, ${pct(Math.abs(su.colectivo_vs_pre))} ${su.colectivo_vs_pre < 0 ? "menos" : "más"}. ` +
    `En el subte hay ${pct(Math.abs(su.subte_vs_pre))} ${su.subte_vs_pre < 0 ? "menos" : "más"}, pero esa diferencia no mide pasajeros: desde diciembre de 2024 parte de los viajes en subte se paga sin SUBE y no figura en estos datos.`,
  "sube-modos-nota": `Mediana de las tarjetas distintas que viajaron cada día hábil en cada modo. El subte funciona solo en CABA y los trenes con SUBE, sobre todo en el Área Metropolitana. ` +
    `Desde diciembre de 2024 el subte acepta tarjetas bancarias y celulares sin contacto, y desde mayo de 2025 pagos con QR: esos viajes no usan la SUBE y no están en estos datos, así que la baja de tarjetas en el subte no es lo mismo que una baja de pasajeros.`,
  "patentes-nota": `Inscripciones iniciales de vehículos cero kilómetro. Automotores incluye autos, camionetas y vehículos de carga. Los datos de motos empiezan en ${au.motos_ini}.`,
  "combustibles-nota": `La mediana de los precios en el surtidor que cada estación de servicio declara para el mes a la Secretaría de Energía ` +
    `(Resolución 1104/2004): la mitad de las estaciones cobra más y la otra mitad, menos. Solo la venta al público en bocas de expendio con movimiento en el mes, y sin los precios ` +
    `que se alejan a menos de la mitad o a más del doble de la mediana del país, en su mayoría cargados divididos por mil. La nafta súper es la de 92 a 95 octanos y el gasoil, el de grado 2. ` +
    `Las estaciones declaran con demora: el último mes es el más reciente en el que declararon casi todas (${n0(CB.estaciones)} vendieron nafta súper al público en ${CB.mes}). ` +
    `La serie mes a mes pasa los precios a pesos de ${CB.mes} con el índice de precios al consumidor del INDEC. La serie año por año es el promedio de la mediana ` +
    `de los doce meses de cada año, desde ${CB.anual_ini}, el primer año completo desde que rige la resolución, y pasa los precios a pesos de ${CB.anual_ult} con el deflactor ` +
    `del producto interno bruto que publica el Banco Mundial, porque el índice de precios al consumidor del INDEC para todo el país empieza en diciembre de 2016.`,
  "patentes-prov-nota": `La provincia es la del registro donde se hizo la inscripción, que no siempre coincide con el lugar donde se usa el vehículo. Por eso algunas jurisdicciones muestran valores muy altos. La población es la proyección del INDEC para ${R.anio_pob_ficha.patentamientos_provincias}, el mismo año.`,
});
Object.assign(MED, {
  "patentes-prov": "autos_1000",
});
Object.assign(DIB, {
  sube: a => lineas(G("sube"), {anim:a, data: T.sube_dia_habil, x:"t", y0:0, mensual:true, huecos:true, ref: su.pre_millones * 1e6,
    refLab: L.marzo, refLabCorto: L.marzoCorto, vf: L.millones2, yf: L.millones1,
    xl: L.mes,
    series:[{k:"total", lab:L.tarjetas, c:NAR, w:2.4}]}),
  "sube-modos": a => lineas(G("sube-modos"), {anim:a, data: T.sube_dia_habil, x:"t", y0:0, mensual:true, huecos:true,
    ref: su.tren_pre_miles * 1e3, refLab: L.trenesMarzo, refLabCorto: L.trenesMarzoCorto,
    vf: L.miles, yf: L.miles,
    xl: L.mes,
    series:[{k:"tren", lab:L.trenes, c:NAR, w:2.4}, {k:"subte", lab:L.subtes, c:FRI, w:2.4}]}),
  patentes: a => lineas(G("patentes"), {anim:a, data: T.patentamientos_anual, x:"anio", y0:0, vf: L.miles, yf: L.miles,
    series:[{k:"autos", lab:L.autos, c:NAR, w:3}, {k:"motos", lab:L.motos, c:FRI, w:2.4}]}),
  "patentes-prov": a => barrasH(G("patentes-prov"), {anim:a, data: T.patentamientos_provincias, k: MED["patentes-prov"],
    ref: MED["patentes-prov"] === "autos_1000" ? au.pais_1000 : au.motos_pais_1000,
    refLab: L.pais(n1(MED["patentes-prov"] === "autos_1000" ? au.pais_1000 : au.motos_pais_1000)), vf: n1, af: n0}),
});
Object.assign(MED, {
  combustibles: "nafta",
  "combustibles-vista": "prov",
});
Object.assign(DIB, {
  combustibles: conTablas("combustibles", () => ({mes: ["combustibles_mensual"], anio: ["combustibles_anual"]})[MED["combustibles-vista"]] || [], a => {
    const p = MED.combustibles, el = G("combustibles"), fp = T.combustibles_provincias.find(r => r.codigo_indec === prov);
    let txt = LEAD.combustibles(p, MED["combustibles-vista"]);
    if (MED["combustibles-vista"] === "anio") {
      // el país y, con una provincia elegida, su línea (en pesos del último año)
      const suya = fp ? new Map(T.combustibles_anual.filter(r => r.codigo_indec === prov).map(r => [r.anio, r[p + "_real"]])) : null;
      if (fp && suya.has(CB.anual_ult)) txt += L.enProv(fp.territorio, suya.get(CB.anual_ult), CB.anual_ult);
      $t("combustibles").textContent = txt;
      return lineas(el, {anim: a, x: "anio", y0: 0, vf: n0, yf: n0,
        data: T.combustibles_anual.filter(r => r.codigo_indec === "00").map(r => ({anio: r.anio, pais: r[p + "_real"], prov: suya ? suya.get(r.anio) ?? null : null})),
        series: [{k: "pais", lab: L.todoElPais, c: NAR}, ...(fp ? [{k: "prov", lab: L.nomProv(fp.territorio), c: FRI}] : [])]});
    }
    if (MED["combustibles-vista"] === "mes") {
      // el país y, con una provincia elegida, su línea
      const suya = fp ? new Map(T.combustibles_mensual.filter(r => r.codigo_indec === prov).map(r => [r.periodo, r[p + "_real"]])) : null;
      if (fp) txt += L.enProv(fp.territorio, suya.get(CB.periodo), CB.mes);
      $t("combustibles").textContent = txt;
      return lineas(el, {anim: a, x: "t", y0: 0, vf: n0, yf: n0, xl: r => L.mesPer(r.periodo), mensual: true,
        data: T.combustibles_mensual.filter(r => r.codigo_indec === "00").map(r => ({t: tPer(r.periodo), periodo: r.periodo, pais: r[p + "_real"], prov: suya ? suya.get(r.periodo) ?? null : null})),
        series: [{k: "pais", lab: L.todoElPais, c: NAR}, ...(fp ? [{k: "prov", lab: L.nomProv(fp.territorio), c: FRI}] : [])]});
    }
    $t("combustibles").textContent = txt;
    barrasH(el, {anim: a, data: T.combustibles_provincias, k: p, vf: n0, af: n0, ref: CB[p], refLab: L.pais(n0(CB[p])),
      tip: d => L.combTip(d, p)});
  }),
});
/* ---------- Rutas y trenes (23 de diciembre de 2026, pedido del autor, docs/roadmap/TRANSPORTE.md) ----------
   Dos capítulos de ocho fichas. Cada fuente cuenta las vías y las rutas a su manera: nunca van dos fuentes en una misma línea. El mapa usa
   sitio/datos/transporte.topo.json, que arma una sola vez scripts/transporte_mapa.py. VIAL y TREN, definidas en datina.js, son R.vial y R.trenes */
const VH = VIAL.historia.filas, VRT = VIAL.rutas.top, TVK = TREN.vias.km, TMP = TREN.mapa;
Object.assign(L, {
  pavimento: "Pavimento", ripio: "Ripio", tierra: "Tierra", km: v => `${n0(v)} km`, kmUnidad: "km",
  red: {nacional: "Red nacional", provincial: "Redes provinciales", "las dos": "Las dos juntas"},
  ruta: r => `Ruta ${r}`, rutaTip: (r, km, ps) => `<b>Ruta nacional ${r}</b><br>${n0(km)} km<br>${ps.length === 1 ? "1 provincia" : `${ps.length} ${ps.includes("CABA") ? "jurisdicciones" : "provincias"}`}`,
  mapaRutas: r => `Mapa de las rutas nacionales, con la ruta ${r} resaltada`, mapaVias: p => `Mapa de las vías de tren activas, abandonadas y desmanteladas, con ${p} resaltada`,
  // las cifras de arriba de cada capítulo: [título, marca, cifra, texto]. La marca es un anillo con un porcentaje, el cartel de una ruta o una bandera
  kpisRutas: () => { const p = VIAL.prov.km[0];
    return [[`Red nacional, ${VIAL.anio}`, {anillo: VIAL.nacional.pct}, L.km(VIAL.nacional.total), `${pct(VIAL.nacional.pct)} pavimentada`],
      [`Redes provinciales, ${VIAL.anio}`, {anillo: VIAL.provincial.pct}, L.km(VIAL.provincial.total), `${pct(VIAL.provincial.pct)} pavimentadas`],
      ["La ruta nacional más larga", {ruta: VRT[0][0]}, L.km(VRT[0][1]), `Pasa por ${VRT[0][2].length} provincias`],
      ["Más kilómetros pavimentados", {prov: p[0]}, p[0], `${L.km(p[1])} en ${VIAL.anio}`]]; },
  kpisTrenes: () => { const a = TREN.amba, k = TREN.cargas, p = TMP.mas[0], m = v => `${n1(v / 1e6)} millones`;
    return [["Vías de tren activas", {anillo: TMP.pct_activas}, L.km(TMP.activas), `${pct(TMP.pct_activas)} de las vías del mapa`],
      [`Pasajeros de tren en el AMBA, ${a.ult[0]}`, null, m(a.ult[1]), a.ult[0] === a.max[0] ? "El máximo de la serie" : `${pct((1 - a.ult[1] / a.max[1]) * 100)} menos que en ${a.max[0]}`],
      [`Toneladas de carga, ${k.ult[0]}`, null, m(k.ult[1]), k.ult[0] === k.max[0] ? "El máximo de la serie" : `Máximo: ${m(k.max[1])} en ${k.max[0]}`],
      ["Más kilómetros de vías activas", {prov: p[0]}, p[0], L.km(p[1])]]; },
  // el mapa con su lista y su cuadro
  deA: ps => ps.length > 1 ? `${ps[0]} a ${ps.at(-1)}` : ps[0],
  rutasTit: "Las más largas", rutasSub: () => `Las ${VIAL.rutas.n} suman ${n0(VIAL.rutas.km)} km`, rutasTodas: n => `Ver las ${n} rutas`,
  rutaFila: (r, km, ps) => `Ruta ${r}, ${L.deA(ps)}, ${n0(km)} km`,
  rutaPuesto: (i, n) => i === 1 ? "La más larga del país" : `Puesto ${i} de ${n} por su largo`,
  rutaPaso: ps => ps.length === 1 ? `Está entera en ${ps[0]}.` : `Pasa por ${ps.length} ${ps.includes("CABA") ? "jurisdicciones" : "provincias"}, de ${L.deA(ps)}.`,
  viasTit: "Vías por provincia", viasSub: "El número es el de las activas. La barra suma los tres estados", viasTodas: n => `Ver las ${n} jurisdicciones`,
  viasFila: d => `${d.territorio}, ${n0(d.activas_km)} km de vías activas, ${n0(d.abandonadas_km)} abandonadas y ${n0(d.desmanteladas_km)} desmanteladas`,
  viasPuesto: (i, n) => i === 1 ? "La que tiene más vías activas" : `Puesto ${i} de ${n} por sus vías activas`,
  viasResto: d => d.total_km === d.activas_km ? "de vías activas. El mapa no registra abandonadas ni desmanteladas." : `de vías activas, ${n0(d.abandonadas_km)} abandonadas y ${n0(d.desmanteladas_km)} desmanteladas.`,
  viasTip: d => `<b>${d.territorio}</b><br>${n0(d.activas_km)} km activos<br>${n0(d.abandonadas_km)} km abandonados<br>${n0(d.desmanteladas_km)} km desmantelados`,
  viasEstados: "Vías que se ven en el mapa", elegido: "Lo elegido", nomTerr: t => t, nomCorto: t => t,
  sinMapa: "No se pudo cargar el mapa. Los datos están en la tabla.",
  rutaTexto: (r, km, ps) => `La ruta nacional ${r} mide ${n0(km)} km en el mapa de Vialidad Nacional y ${ps.length === 1 ? `está entera en ${ps[0]}` : `pasa por ${ps.length} ${ps.includes("CABA") ? "jurisdicciones" : "provincias"}: ${lista(ps)}`}.` +
    (r === VRT[0][0] ? ` Es la más larga del país. Le siguen ${lista(VRT.slice(1, 4).map(x => `la ${x[0]} (${n0(x[1])} km)`))}.` : ""),
  vialProv: k => { const x = f => ([t, v]) => `${t} (${f(v)})`, p = VIAL.prov;
    return k === "km" ? `${lista(p.km.map(x(L.km)))} tenían en ${VIAL.anio} más kilómetros de rutas pavimentadas que el resto, con las nacionales y las provinciales sumadas. Las que menos tenían eran ${lista(p.km_menos.map(x(L.km)))}.`
      : k === "densidad" ? `Según el tamaño de cada provincia, ${lista(p.densidad.map(x(n1)))} tenían en ${VIAL.anio} más kilómetros pavimentados cada 1.000 km² de superficie. Las que menos tenían eran ${lista(p.densidad_menos.map(x(n1)))}. ` +
        `En las 23 provincias juntas eran ${n1(p.pais_densidad)}.`
      : `Las provincias con la mayor parte de sus rutas pavimentada eran, en ${VIAL.anio}, ${lista(p.pct.map(x(pct)))}. Las de menor parte, ${lista(p.pct_menos.map(x(pct)))}. En el total de las 23, el ${pct(VIAL.dos.pct)}.`; },
  vialPais: v => `23 provincias ${v}`,
  vialTip: d => `<b>${d.territorio}</b><br>${n0(d.pavimento_nacional_km)} km pavimentados de rutas nacionales<br>${n0(d.pavimento_provincial_km)} km pavimentados de rutas provinciales<br>${pct(d.pct_pavimento)} de su red`,
  vias: "Vías de tren", rutasPav: "Rutas nacionales pavimentadas", rutasPavCorto: "Rutas",
  viasTexto: k => k === "vias"
    ? `La red de trenes creció sobre todo entre 1880 y 1914, de ${n0(TVK[1880])} a ${n0(TVK[1914])} km. Llegó a ${n0(TREN.vias.max[1])} en ${TREN.vias.max[0]} y en ${TREN.vias.fin} quedaban ${n0(TVK[TREN.vias.fin])}, ` +
      `${pct((1 - TVK[TREN.vias.fin] / TREN.vias.max[1]) * 100)} menos. El tren de pasajeros se retiró más que las vías: en ${TREN.localidades[0][0]} llegaba a ${n0(TREN.localidades[0][1])} localidades y en ${TREN.localidades[1][0]}, a ${n0(TREN.localidades[1][1])}.`
    : `En ${TREN.vias.pav_ini[0]} había ${n0(TREN.vias.pav_ini[1])} km de rutas nacionales pavimentadas. En ${TREN.vias.pav_fin[0]} eran ${n0(TREN.vias.pav_fin[1])}, casi lo mismo que las vías de tren que quedaban en ${TREN.vias.fin}: ${n0(TVK[TREN.vias.fin])}. ` +
      `Que una red creciera mientras la otra se achicaba no alcanza para decir que una causó lo otro.`,
  activas: "Activas", abandonadas: "Abandonadas", desmanteladas: "Desmanteladas",
  viasMapa: () => `El Instituto Geográfico Nacional registra ${n0(TMP.total)} km de vías: ${n0(TMP.activas)} activas (${pct(TMP.pct_activas)}), ${n0(TMP.abandonadas)} abandonadas y ${n0(TMP.desmanteladas)} desmanteladas. ` +
    `Las provincias con más vías activas son ${lista(TMP.mas.map(([t, v]) => `${t} (${n0(v)} km)`))}. ` + (TMP.sin.length ? `${lista(TMP.sin)} no ${TMP.sin.length > 1 ? "tienen" : "tiene"} ninguna activa.` : ""),
  enLoQueVa: (o, que) => o ? ` Entre enero y ${MESES[o.mes - 1]} de ${o.anio} ${que(sin0(n1(o.valor / 1e6)))}, ${pct(Math.abs(o.var))} ${o.var < 0 ? "menos" : "más"} que en los mismos meses de ${o.anio - 1}.` : "",
  larga: "Larga distancia", regionales: "Regionales",
  pasajeros: k => { const a = TREN.amba, l = TREN.larga, r = TREN.regionales;
    return k === "amba" ? `El máximo de la serie fue en ${a.max[0]}, con ${sin0(n1(a.max[1] / 1e6))} millones de pasajeros que pagaron boleto. En ${a.ult[0]} hubo ${pct(Math.abs(a.ult[1] / a.max[1] - 1) * 100)} menos.` +
        L.enLoQueVa(a.va, v => `fueron ${v} millones`)
      : `En ${l.ult[0]} viajaron ${n0(l.ult[1])} pasajeros en trenes de larga distancia y ${n0(r.ult[1])} en trenes regionales. El máximo de los de larga distancia fue en ${l.max[0]}, con ${n0(l.max[1])}.` +
        L.enLoQueVa(l.va, () => `los de larga distancia llevaron ${n0(l.va.valor)}`); },
  cargas: k => { const c = TREN.cargas, r = TREN.red_cargas;
    return k === "anio" ? `En ${c.ult[0]} los trenes de carga llevaron ${n1(c.ult[1] / 1e6)} millones de toneladas. El máximo de la serie fue en ${c.max[0]}, con ${n1(c.max[1] / 1e6)} millones, y en ${c.ini[0]} habían sido ${sin0(n1(c.ini[1] / 1e6))}.` +
        L.enLoQueVa(c.va, v => `fueron ${v} millones`)
      : `De los ${n0(r.uso + r.sin)} km de vías de la red de cargas, ${n0(r.uso)} estaban en uso en ${r.anio} y ${n0(r.sin)}, el ${pct(r.pct_sin)}, no tenían operación.`; },
  toneladas: "Toneladas", enUso: "En uso", sinOperacion: "Sin operación", empresa: t => t,
  empresaCorta: {"Trenes Argentinos Cargas, línea Belgrano": "TAC, Belgrano", "Trenes Argentinos Cargas, línea San Martín": "TAC, San Martín", "Trenes Argentinos Cargas, línea Urquiza": "TAC, Urquiza",
    "Ferroexpreso Pampeano": "Ferroexpreso", "Nuevo Central Argentino": "Nuevo Central"},
});
textosParte({
  "red-vial": `Al ${VIAL.fecha}, la red nacional tenía ${n0(VIAL.nacional.total)} km de rutas, con ${n0(VIAL.nacional.pavimento)} pavimentados. Las redes provinciales sumaban ${n0(VIAL.provincial.total)} km, ${veces(VIAL.provincial.total, VIAL.nacional.total)} veces la nacional, ` +
    `con ${n0(VIAL.provincial.pavimento)} pavimentados. Entre las dos, el ${pct(VIAL.dos.pct)} de los kilómetros tenía pavimento.`,
  "red-vial-nota": `La red nacional es la que está a cargo de la Nación, y las provinciales, las de las 23 provincias, según el Consejo Vial Federal, que reúne a Vialidad Nacional y a las vialidades de cada provincia. CABA no figura en sus cuadros. ` +
    `No están los caminos rurales de municipios y comunas ni las calles de las ciudades: un trabajo de la Cámara Argentina de la Construcción estima los caminos rurales en ${n0(381440)} km. Los cuadros tienen la misma fecha para las dos redes, y son los últimos que publicó el Consejo.`,
  "red-vial-historia": `En ${VH[0][0]} había ${n0(VH[0][1])} km pavimentados, y en ${VH.at(-1)[0]}, ${n0(VH.at(-1)[1])}. El mayor aumento fue entre 1960 y 1970, de ${n0(VH.find(f => f[0] === 1960)[1])} a ${n0(VH.find(f => f[0] === 1970)[1])}. ` +
    `El total de la red nacional bajó de ${n0(VH.find(f => f[0] === 1960)[2])} km en 1960 a ${n0(VH.find(f => f[0] === 1980)[2])} en 1980, sobre todo porque la Nación pasó rutas a las provincias.`,
  "red-vial-historia-nota": `Un dato cada diez años hasta 1990, y después los de ${VIAL.historia.previo} y ${VIAL.anio}: entre las dos últimas columnas pasan ${VIAL.anio - VIAL.historia.previo} años. Hasta ${VIAL.historia.previo} los reunió un estudio de la CEPAL con datos de FIEL y de Vialidad Nacional, y el de ${VIAL.anio} es del Consejo Vial Federal. ` +
    `Por eso la comparación de ${VIAL.anio} con los años anteriores es aproximada. No encontramos una serie oficial de todos los años. Solo cuenta la red nacional, no las rutas provinciales.`,
  "rutas-nacionales": L.rutaTexto(...VRT[0]),
  "rutas-nacionales-nota": `El largo se mide sobre el trazado del mapa de Vialidad Nacional, que es de ${VIAL.rutas.anio_mapa}, una sola vez en las rutas con dos manos separadas, y puede diferir del oficial: para la ruta 40, la Nación informa ${n0(VIAL.rutas.oficial_40)} km. ` +
    `El trazado incluye los tramos que atraviesan ciudades. En la ruta 3 no se cuenta el cruce del estrecho de Magallanes ni el tramo que pasa por Chile. No entran las rutas provinciales, los accesos ni las variantes. Una ruta se elige en el mapa, en la lista o en el selector.`,
  "red-vial-provincias": L.vialProv("km"),
  "red-vial-provincias-nota": `Suma las rutas nacionales y las provinciales que pasan por cada provincia, según el Consejo Vial Federal al ${VIAL.fecha}. CABA no figura en sus cuadros. No están los caminos rurales de los municipios. ` +
    `Cada provincia decide qué caminos forman su red, y por eso el porcentaje pavimentado no se compara con exactitud: una provincia que incluye muchos caminos de tierra queda con un porcentaje menor. En Tierra del Fuego la superficie es la de la isla, sin la Antártida ni las islas del Atlántico Sur.`,
  "vias-historia": L.viasTexto("vias"),
  "vias-historia-nota": `El gráfico une los diez años que reúne un trabajo del geógrafo Alejandro Benedetti, con datos de Juan Roccatagliata y de la Secretaría de Transporte. Otros estudios dan cifras parecidas, no iguales: están en la tabla, cada uno en su columna. ` +
    `No encontramos una serie oficial completa. No se puede seguir la línea hasta hoy con los datos actuales, porque cuentan otra cosa: el mapa de este capítulo mide el trazado, y la Comisión Nacional de Regulación del Transporte, solo las vías de carga. ` +
    `Las rutas son las nacionales pavimentadas, sin las provinciales. La baja del total de localidades mide las que se quedaron sin servicio, no las que desaparecieron.`,
  "vias-mapa": L.viasMapa(),
  "vias-mapa-nota": `El largo se mide sobre el trazado del mapa del Instituto Geográfico Nacional, que no dice de qué fecha es. "Activa" es el estado que le da el Instituto a la vía y no dice que hoy pase un tren: según la Comisión Nacional de Regulación del Transporte, el ${pct(TREN.red_cargas.pct_sin)} de las vías de carga ` +
    `no tenía operación en ${TREN.red_cargas.anio}. "Desmantelada" es la vía que se levantó. El mapa no incluye los subtes.`,
  "trenes-pasajeros": L.pasajeros("amba"),
  "trenes-pasajeros-nota": `Cuenta los pasajeros que pagaron boleto, y no personas distintas: quien viaja dos veces suma dos. Quien viaja sin pagar no figura. No es lo mismo que las tarjetas SUBE del primer capítulo, que cuentan cada tarjeta una vez por día. El área metropolitana suma las líneas Mitre, Sarmiento, Roca, San Martín, Belgrano Norte, Belgrano Sur, Urquiza y Tren de la Costa. ` +
    `Los regionales empiezan en ${TREN.regionales.ini[0]}: antes la fuente trae como mucho un servicio por año, en Salta o en Entre Ríos. Los trenes turísticos están en la tabla. El gráfico muestra solo años completos. La baja de 2020 coincide con las restricciones de la pandemia.`,
  "trenes-cargas": L.cargas("anio"),
  "trenes-cargas-nota": `Las toneladas suman lo que informan todas las empresas de carga, y el gráfico muestra solo años completos. Las vías de cada empresa son las de su red de cargas, en uso o sin operación, según la Comisión Nacional de Regulación del Transporte. ` +
    `No incluyen las que usan solo los trenes de pasajeros del área metropolitana. TAC es Trenes Argentinos Cargas, la empresa estatal que opera las líneas Belgrano, San Martín y Urquiza.`,
});
Object.assign(MED, {"red-vial": "km", "rutas-nacionales-sel": VRT[0][0], "vias-mapa-sel": prov, "red-vial-provincias": "km", "vias-historia": "vias", "trenes-pasajeros": "amba", "trenes-cargas": "anio"});
const SUPERFICIES = () => [{k: "pavimento", lab: L.pavimento, c: NAR, texto: tintaSobre(NAR)}, {k: "ripio", lab: L.ripio, c: css("--sol"), texto: tintaSobre(css("--sol"))},
  {k: "tierra", lab: L.tierra, c: "#C9CFD6", texto: tintaSobre("#C9CFD6")}];
/* El tablero de cada capítulo (23 de diciembre de 2026, maqueta "Tablero por capítulo", elegida por el autor entre tres): arriba, cuatro cifras
   (las tarjetas de Rutas comerciales), y la primera ficha a todo el ancho, con el mapa, un cuadro con lo elegido y la lista al costado. El
   mapa, la lista y el selector eligen lo mismo. Al elegir no se vuelve a dibujar: cambian el trazo marcado, el cuadro, la fila y el texto */
let TOPO_TRANSP = null, TOPO_VEC = null;
const cargarTransporte = () => TOPO_TRANSP ? Promise.resolve(TOPO_TRANSP) : d3.json(RAIZ + "datos/transporte.topo.json").then(t => (TOPO_TRANSP = t));
// los países de alrededor (el archivo de Migración interna): sin ellos el mapa se dibuja igual
const cargarVecinos = () => TOPO_VEC ? Promise.resolve(TOPO_VEC) : d3.json(RAIZ + "datos/vecinos.topo.json").then(t => (TOPO_VEC = topojson.feature(t, t.objects.vecinos).features)).catch(() => (TOPO_VEC = []));
const TT_ANCHO = 700, TT_FILAS = 14, TT_CHICO = 6, TT = {};
let nTablero = 0;
// el cartel de las rutas nacionales, con su número
const ESCUDO = "M5 2.5h22a2.5 2.5 0 0 1 2.5 2.5v13c0 6.8-7.5 10.8-13.5 13C10 28.8 2.5 24.8 2.5 18V5A2.5 2.5 0 0 1 5 2.5z";
const escudoDentro = n => `<path d="${ESCUDO}" fill="#fff" stroke="${css("--ink")}" stroke-width="2"/><text x="16" y="20.5" text-anchor="middle" font-family="${css("--f").replace(/"/g, "'")}" font-weight="700" font-size="${String(n).length > 2 ? 12.5 : 15.5}" fill="${css("--ink")}">${n}</text>`;
const cartel = (n, lado) => `<svg class="tt-cartel" width="${lado}" height="${lado}" viewBox="0 0 32 33" aria-hidden="true">${escudoDentro(n)}</svg>`;
const anilloKpi = p => { const v = 2 * Math.PI * 19;
  return `<svg class="tt-anillo" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19"/><circle class="v" cx="24" cy="24" r="19" stroke-dasharray="${(v * p / 100).toFixed(2)} ${v.toFixed(2)}" transform="rotate(-90 24 24)"/></svg>`; };
const marcaKpi = m => !m ? "" : m.anillo != null ? anilloKpi(m.anillo) : m.ruta ? cartel(m.ruta, 40) : bandera(COD_PROV[m.prov]);
const pintarKpis = (id, ks) => { $(id).innerHTML = ks.map(([tit, m, cifra, sub]) => `<div class="rt-kpi"><p class="rt-k-tit">${tit}</p><p class="rt-k-cifra tt-cifra">${marcaKpi(m)}<span${m?.prov ? ` class="tt-prov"` : ""}>${m?.prov ? L.nomCorto(cifra) : cifra}</span></p><p class="rt-k-sub">${sub}</p></div>`).join(""); };
// después de que corra todo el código: en inglés, sus textos llegan después de esta parte
queueMicrotask(() => { pintarKpis("kpis-rutas", L.kpisRutas()); pintarKpis("kpis-trenes", L.kpisTrenes()); });

// El mapa de un tablero, en caja: el mar, los países de alrededor, las provincias y lo que dibuje o.capas. Devuelve marcar(clave)
function mapaTablero(caja, o, w, h) {
  const svg = d3.select(caja).append("svg").attr("viewBox", `0 0 ${w} ${h}`).attr("role", "img");
  svg.append("rect").attr("width", w).attr("height", h).attr("fill", css("--tt-mar"));
  const proy = d3.geoMercator().fitExtent([[w * .05, 14], [w - 8, h - 14]], GEO), camino = d3.geoPath(proy);
  const fuera = d3.geoPath(d3.geoMercator().scale(proy.scale()).translate(proy.translate()).clipExtent([[-20, -20], [w + 20, h + 20]]));
  svg.append("g").selectAll("path").data(TOPO_VEC).join("path").attr("d", fuera).attr("fill", css("--tt-vecino")).attr("stroke", css("--tt-frontera")).attr("stroke-width", .8);
  const provs = svg.append("g").attr("class", "tt-provs").selectAll("path").data(GEO.features).join("path").attr("d", camino).attr("fill", "#fff").attr("stroke", css("--tt-limite")).attr("stroke-width", .8);
  const g = k => svg.append("g").attr("class", k).attr("fill", "none").attr("stroke-linejoin", "round").attr("stroke-linecap", "round");
  const marcar = o.capas({svg, g, proy, camino, provs, chico: w < 440, imagen: o.imagen});
  return k => { svg.attr("aria-label", o.nombreMapa(k)); marcar(k); };
}
// o: {g, sel, items, clave(d), marca(d), nombre(d), valor(d), barra(d), etiqueta(d), tit, sub, todas(n), arriba, cuadro(d), nombreMapa, capas, elegido(k)}
function tablero(el, o) {
  if (!GEO || !TOPO_TRANSP || !TOPO_VEC) {
    if (!el.querySelector("svg")) esperando(el);
    Promise.all([cargarGeo(), cargarTransporte(), cargarVecinos()]).then(() => tablero(el, o)).catch(() => sinDatos(el, L.sinMapa));
    return;
  }
  const ancho = el.clientWidth >= TT_ANCHO, est = (TT[o.g] ||= {todas: false}), dato = k => o.items.find(d => o.clave(d) === k);
  el.removeAttribute("aria-busy"); el.resaltar = () => {};
  // si el foco estaba en una fila, en "Ver las…" o en un estado (con el zoom o al girar el celular se dibuja de nuevo), vuelve a su lugar
  const a = el.contains(document.activeElement) ? document.activeElement : null, conFoco = !a ? null : a.dataset.k ? `[data-k="${a.dataset.k}"]` : a.dataset.e ? `button[data-e="${a.dataset.e}"]` : ".tt-mas";
  el.innerHTML = `${o.arriba || ""}<div class="tt-tablero${ancho ? " tt-ancho" : ""}"><div class="tt-mapa"><div class="tt-lienzo"></div><section class="tt-cuadro" aria-label="${esc(L.elegido)}"></section></div>` +
    `<div class="tt-lado"><h3>${o.tit}</h3><p class="tt-sub">${o.sub}</p><ol class="tt-lista"></ol><button type="button" class="boton chico tt-mas"></button></div></div>`;
  const lienzoM = el.querySelector(".tt-lienzo"), lis = el.querySelector(".tt-lista"), mas = el.querySelector(".tt-mas"), w = lienzoM.clientWidth;
  const marcar = mapaTablero(lienzoM, o, w, Math.max(ancho ? 640 : 0, Math.min(780, Math.round(w * 1.48))));
  // las primeras filas y, si no está entre ellas, la elegida al final. Se vuelve a escribir solo si cambian las filas, y el foco queda en la suya
  let puestas = "";
  const filas = k => {
    const n = est.todas ? o.items.length : ancho ? TT_FILAS : TT_CHICO, xs = o.items.slice(0, n);
    if (!xs.some(d => o.clave(d) === k)) xs.push(dato(k));
    const claves = xs.map(o.clave).join();
    if (claves !== puestas) {
      const foco = lis.contains(document.activeElement) ? document.activeElement.dataset.k : null;
      lis.innerHTML = xs.map(d => `<li><button type="button" class="tt-fila" data-k="${o.clave(d)}" aria-label="${esc(o.etiqueta(d))}">${o.marca(d)}<span class="tt-n">${esc(o.nombre(d))}</span><span class="tt-v">${L.km(o.valor(d))}</span>${o.barra(d)}</button></li>`).join("");
      puestas = claves;
      if (foco) lis.querySelector(`[data-k="${foco}"]`)?.focus({preventScroll: true});
    }
    lis.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.k === k)));
    mas.textContent = est.todas ? tr("Ver menos") : o.todas(o.items.length); mas.setAttribute("aria-expanded", String(est.todas));
  };
  const pintar = k => { marcar(k); filas(k); el.querySelector(".tt-cuadro").innerHTML = o.cuadro(dato(k)); o.sel.value = k; o.elegido(dato(k)); };
  el.elegir = k => { if (k === MED[o.g + "-sel"]) return; MED[o.g + "-sel"] = k; pintar(k); avisar(o.etiqueta(dato(k))); };
  lis.addEventListener("click", ev => { const b = ev.target.closest("[data-k]"); if (!b) return;
    el.elegir(b.dataset.k);
    // en una columna el mapa queda arriba de la lista: al tocar una fila, vuelve a la vista. Con el teclado la página no se mueve
    if (!ancho && ev.detail) el.querySelector(".tt-mapa").scrollIntoView({block: "start", behavior: REDUCIR ? "auto" : "smooth"});
  });
  mas.addEventListener("click", () => {
    est.todas = !est.todas; filas(MED[o.g + "-sel"]);
    // al abrir, el foco va a la primera fila nueva. Al cerrar, el botón queda a la vista
    if (est.todas) lis.children[ancho ? TT_FILAS : TT_CHICO]?.firstElementChild.focus({preventScroll: true}); else mas.scrollIntoView({block: "nearest"});
  });
  pintar(MED[o.g + "-sel"]);
  el.paraImagen = caja => mapaTablero(caja, {...o, imagen: true}, 560, 829)(MED[o.g + "-sel"]);
  o.despues?.(el);
  if (conFoco) el.querySelector(conFoco)?.focus({preventScroll: true});
  // al abrir o cerrar el índice del costado cambia el ancho de la ficha y no el de la ventana: el mapa se vuelve a dibujar a su medida
  el.anchoTT = el.clientWidth;
  if (!el.vigiaTT) { let t; (el.vigiaTT = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => { if (el.clientWidth && Math.abs(el.clientWidth - el.anchoTT) > 24) DIB[o.g](false); }, 200); })).observe(el); }
  const fi = el.closest(".ficha"), bi = fi?.querySelector(".accion.imagen"); if (bi) bi.hidden = !fuenteImagen(fi);
}
// los selectores de los dos tableros, que se llenan una vez
const llenarSel = (sel, g, pares) => {
  if (sel.options.length) return;
  pares.forEach(([v, t]) => sel.add(new Option(t, v)));
  sel.addEventListener("change", () => G(g).elegir?.(sel.value));
};
const selRuta = $("ruta-nacional-sel"), selVias = $("vias-prov-sel");
const barraTT = partes => `<span class="tt-barra" aria-hidden="true">${partes.map(([p, c]) => `<i style="width:${p.toFixed(2)}%;background:${c}"></i>`).join("")}</span>`;
const cuadroTT = (marca, tit, sub, cifra, texto) => `<div class="tt-c-cab">${marca}<div><h3>${tit}</h3><p>${sub}</p></div></div><p class="tt-c-num">${cifra}</p><p class="tt-c-txt">${texto}</p>`;
// Las rutas: todas en celeste, la elegida en azul con las provincias por donde pasa, y el cartel de las más largas
const capasRutas = (o, filas) => ({svg, g, proy, camino, provs, chico}) => {
  const de = new Map(filas.map(r => [r.ruta, r])), rutas = topojson.feature(TOPO_TRANSP, TOPO_TRANSP.objects.rutas).features.filter(f => de.has(f.properties.r)), traza = new Map(rutas.map(f => [f.properties.r, f]));
  const todas = g("tt-rutas").selectAll("path").data(rutas).join("path").attr("d", camino).attr("stroke", css("--tt-ruta")).attr("stroke-width", 1.2);
  const marca = g("tt-elegida"), blanco = marca.append("path").attr("stroke", "#fff").attr("stroke-width", chico ? 6 : 8), azul = marca.append("path").attr("stroke", css("--azul-hondo")).attr("stroke-width", chico ? 3 : 4);
  // un trazo invisible y ancho sobre cada ruta, para señalarla o tocarla. Con el teclado se elige en la lista o en el selector
  if (!o.imagen) g("tt-toques").selectAll("path").data(rutas).join("path").attr("d", camino).attr("stroke", "transparent").attr("stroke-width", 12)
    .on("pointermove", (ev, f) => { const r = de.get(f.properties.r), el = G("rutas-nacionales"), [x, y] = d3.pointer(ev, el); todas.filter(q => q === f).attr("stroke-width", 2.6); mostrarTip(el, L.rutaTip(r.ruta, r.km, r.pasa), x, y); })
    .on("pointerleave", (ev, f) => { todas.filter(q => q === f).attr("stroke-width", 1.2); ocultarSiMouse(ev); })
    .on("click", (ev, f) => G("rutas-nacionales").elegir(f.properties.r));
  // los carteles: cada uno sobre su ruta, cerca de su mitad y lejos de los que ya están
  const gc = svg.append("g").attr("class", "tt-carteles"), cerca = chico ? 32 : 34;
  const puntos = r => { const x = traza.get(r).geometry; return (x.type === "LineString" ? [x.coordinates] : x.coordinates).flat().map(q => proy(q)); };
  const lugar = (r, ocupados) => { const ps = puntos(r), medio = d3.mean(ps, q => q[1]), dist = q => d3.min(ocupados, u => Math.hypot(u[0] - q[0], u[1] - q[1])) ?? 99;
    const p = d3.greatest(ps, q => Math.min(70, dist(q)) - Math.abs(q[1] - medio) * .12); return {p, libre: dist(p)}; };
  const poner = (r, p, lado) => gc.append("g").attr("data-r", r).attr("transform", `translate(${p[0] - lado / 2},${p[1] - lado / 2}) scale(${lado / 32})`).html(escudoDentro(r)).on("click", () => G("rutas-nacionales").elegir(r));
  return k => {
    const f = traza.get(k), pasa = new Set(de.get(k).pasa.map(t => COD_PROV[t]));
    blanco.attr("d", camino(f)); azul.attr("d", camino(f));
    provs.attr("fill", d => pasa.has(d.properties.codigo_indec) ? css("--tt-pasa") : "#fff");
    // el de la elegida va primero, así los demás se corren
    gc.selectAll("*").remove();
    const suyo = lugar(k, []), ocupados = [suyo.p];
    filas.slice(0, chico ? 7 : 12).filter(r => r.ruta !== k).forEach(r => { const {p, libre} = lugar(r.ruta, ocupados); if (libre < cerca) return; ocupados.push(p); poner(r.ruta, p, chico ? 22 : 24); });
    poner(k, suyo.p, chico ? 29 : 34);
  };
};
// Las vías: un color por estado, y en la provincia elegida, más anchas
const ESTADOS_VIA = () => [{k: "activas_km", id: "activa", lab: L.activas, c: NAR, ancho: 2.2}, {k: "abandonadas_km", id: "abandonada", lab: L.abandonadas, c: css("--sol-fuerte"), ancho: 1.8}, {k: "desmanteladas_km", id: "desmantelada", lab: L.desmanteladas, c: "#6F7A86", ancho: 1.5, raya: "5 3"}];
const viasOcultas = new Set();
const capasVias = (o, filas) => ({svg, g, camino, provs, chico}) => {
  const de = new Map(filas.map(d => [d.codigo_indec, d])), vias = topojson.feature(TOPO_TRANSP, TOPO_TRANSP.objects.vias).features, est = ESTADOS_VIA().reverse(), id = `tt-recorte-${++nTablero}`;
  const recorteP = svg.append("defs").append("clipPath").attr("id", id).append("path");
  const dibujar = (gr, mult) => est.forEach(e => gr.append("path").datum(vias.find(f => f.properties.e === e.id)).attr("data-e", e.id).attr("d", camino).attr("stroke", e.c).attr("stroke-linecap", e.raya ? "butt" : null).attr("stroke-dasharray", e.raya || null).attr("stroke-width", e.ancho * (chico ? .75 : 1) * mult)
    .attr("display", !o.imagen && viasOcultas.has(e.id) ? "none" : null));
  dibujar(g("tt-vias").attr("pointer-events", "none"), 1);
  dibujar(g("tt-vias-prov").attr("pointer-events", "none").attr("clip-path", `url(#${id})`), 1.7);
  const borde = svg.append("path").attr("class", "tt-borde").attr("fill", "none").attr("stroke", css("--azul-hondo")).attr("stroke-width", 1.4).attr("pointer-events", "none");
  if (!o.imagen) provs.filter(f => de.has(f.properties.codigo_indec)).style("cursor", "pointer")
    .on("pointermove", (ev, f) => { const d = de.get(f.properties.codigo_indec), el = G("vias-mapa"), [x, y] = d3.pointer(ev, el); mostrarTip(el, L.viasTip(d), x, y); })
    .on("pointerleave", ocultarSiMouse).on("click", (ev, f) => G("vias-mapa").elegir(f.properties.codigo_indec));
  return k => {
    const f = GEO.features.find(q => q.properties.codigo_indec === k);
    recorteP.attr("d", camino(f)); borde.attr("d", camino(f));
    provs.attr("fill", d => d === f ? css("--tt-pasa") : "#fff");
  };
};
Object.assign(DIB, {
  "red-vial": conTablas("red-vial", ["vial_red"], a => {
    const p = MED["red-vial"] === "pct", cl = SUPERFICIES().map(c => p ? {...c, k: "pct_" + c.k} : c);
    leyenda("red-vial-ley", cl);
    const angosto = G("red-vial").clientWidth < 520;
    apiladasH(G("red-vial"), {anim: a, claves: cl, sinProv: true, fuerte: d => d.codigo_indec === "las dos", data: T.vial_red.map(r => ({...r, codigo_indec: r.red, territorio: L.red[r.red]})),
      ...(p ? {valF: pct} : {minValor: 47, sinValores: angosto, max: angosto ? 345000 : 275000, ticks: angosto ? [0, 200000] : [0, 100000, 200000], ejeF: L.km, tipF: L.km, alFinal: r => n0(r.total)})});
  }),
  "red-vial-historia": conTablas("red-vial-historia", ["vial_historia"], a => {
    leyenda("red-vial-historia-ley", SUPERFICIES());
    columnasApiladas(G("red-vial-historia"), {anim: a, data: T.vial_historia, claves: SUPERFICIES(), cadaTick: .5, l: 52, af: n0, vf: n0, unidad: L.kmUnidad});
  }),
  "rutas-nacionales": conTablas("rutas-nacionales", ["vial_rutas"], () => {
    const filas = T.vial_rutas.map(r => ({...r, ruta: String(r.ruta), pasa: r.recorrido.split(", ")})), max = filas[0].km;
    llenarSel(selRuta, "rutas-nacionales", [...filas].sort((p, q) => p.ruta - q.ruta).map(r => [r.ruta, L.ruta(r.ruta)]));
    tablero(G("rutas-nacionales"), {g: "rutas-nacionales", sel: selRuta, items: filas, clave: r => r.ruta, marca: r => cartel(r.ruta, 30), nombre: r => L.deA(r.pasa), valor: r => r.km,
      barra: r => barraTT([[r.km / max * 100, NAR]]), etiqueta: r => L.rutaFila(r.ruta, r.km, r.pasa), tit: L.rutasTit, sub: L.rutasSub(), todas: L.rutasTodas, nombreMapa: L.mapaRutas,
      cuadro: r => cuadroTT(cartel(r.ruta, 40), L.ruta(r.ruta), L.rutaPuesto(filas.indexOf(r) + 1, filas.length), L.km(r.km), L.rutaPaso(r.pasa)),
      elegido: r => { $t("rutas-nacionales").textContent = L.rutaTexto(r.ruta, r.km, r.pasa); }, capas: x => capasRutas(x, filas)(x)});
  }),
  "red-vial-provincias": conTablas("red-vial-provincias", ["vial_provincias"], a => {
    const k = MED["red-vial-provincias"], m = {km: ["pavimento_km", n0], densidad: ["pavimento_km_cada_1000_km2", n1, VIAL.prov.pais_densidad], pct: ["pct_pavimento", pct, VIAL.dos.pct]}[k];
    $t("red-vial-provincias").textContent = L.vialProv(k);
    barrasH(G("red-vial-provincias"), {anim: a, data: T.vial_provincias, k: m[0], vf: m[1], af: k === "pct" ? pct : n0, tip: L.vialTip, ...(m[2] ? {ref: m[2], refLab: L.vialPais(m[1](m[2])), paisLab: L.vialPais("").trim()} : {})});
  }),
  "vias-historia": conTablas("vias-historia", ["trenes_vias"], a => {
    const k = MED["vias-historia"], data = T.trenes_vias.filter(r => r.vias_km != null || k === "rutas" && r.rutas_nacionales_pavimentadas_km != null);
    const desde = d3.max(data.filter(r => r.vias_km != null && r.anio <= VIAL.historia.ini), r => r.anio);
    $t("vias-historia").textContent = L.viasTexto(k);
    lineas(G("vias-historia"), {anim: a, data: k === "rutas" ? data.filter(r => r.anio >= desde) : data, x: "anio", y0: 0, vf: n0, yf: n0,
      series: [{k: "vias_km", lab: L.vias, c: NAR, w: 3}, ...(k === "rutas" ? [{k: "rutas_nacionales_pavimentadas_km", lab: G("vias-historia").clientWidth < 520 ? L.rutasPavCorto : L.rutasPav, c: FRI, w: 3}] : [])]});
  }),
  "vias-mapa": conTablas("vias-mapa", ["trenes_vias_provincias"], () => {
    const filas = T.trenes_vias_provincias.filter(r => r.total_km > 0).sort((p, q) => q.activas_km - p.activas_km), max = d3.max(filas, r => r.total_km), est = ESTADOS_VIA();
    if (!filas.some(r => r.codigo_indec === MED["vias-mapa-sel"])) MED["vias-mapa-sel"] = filas[0].codigo_indec;
    llenarSel(selVias, "vias-mapa", [...filas].map(r => [r.codigo_indec, L.nomTerr(r.territorio)]).sort((p, q) => p[1].localeCompare(q[1], IDIOMA)));
    tablero(G("vias-mapa"), {g: "vias-mapa", sel: selVias, items: filas, clave: r => r.codigo_indec, marca: r => bandera(r.codigo_indec), nombre: r => L.nomTerr(r.territorio), valor: r => r.activas_km,
      barra: r => barraTT(est.filter(e => r[e.k]).map(e => [r[e.k] / max * 100, e.c])), etiqueta: L.viasFila, tit: L.viasTit, sub: L.viasSub, todas: L.viasTodas, nombreMapa: k => L.mapaVias(L.nomTerr(NOMBRES[k])),
      // los estados: la leyenda, y cada uno se saca o se pone en el mapa
      arriba: `<div class="pol-ley tt-estados" role="group" aria-label="${esc(L.viasEstados)}">${est.map(e => `<button type="button" data-e="${e.id}" aria-pressed="${!viasOcultas.has(e.id)}"><i${e.raya ? ` class="tt-raya"` : ""} style="background:${e.c}"></i>${e.lab} <small>${L.km(TMP[e.k.replace("_km", "")])}</small></button>`).join("")}</div>`,
      despues: el => el.querySelectorAll(".tt-estados button").forEach(b => b.addEventListener("click", () => {
        const ver = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(ver));
        viasOcultas[ver ? "delete" : "add"](b.dataset.e);
        el.querySelectorAll(`path[data-e="${b.dataset.e}"]`).forEach(p => ver ? p.removeAttribute("display") : p.setAttribute("display", "none"));
      })),
      cuadro: r => cuadroTT(bandera(r.codigo_indec), L.nomTerr(r.territorio), L.viasPuesto(filas.indexOf(r) + 1, filas.length), L.km(r.activas_km), L.viasResto(r)),
      elegido: () => {}, capas: x => capasVias(x, filas)(x)});
  }),
  "trenes-pasajeros": conTablas("trenes-pasajeros", ["trenes_pasajeros"], a => {
    const k = MED["trenes-pasajeros"], amba = k === "amba";
    $t("trenes-pasajeros").textContent = L.pasajeros(k);
    lineas(G("trenes-pasajeros"), {anim: a, data: amba ? T.trenes_pasajeros : T.trenes_pasajeros.filter(r => r.larga_distancia != null), x: "anio", y0: 0, vf: L.millones1, yf: amba ? v => L.millones1(v).replace(/[.,]0/, "") : L.millones1, huecos: true,
      series: amba ? [{k: "amba", lab: L.trenes, c: NAR, w: 3}] : [{k: "larga_distancia", lab: L.larga, c: NAR, w: 3}, {k: "regionales", lab: L.regionales, c: FRI, w: 3}]});
  }),
  "trenes-cargas": conTablas("trenes-cargas", () => MED["trenes-cargas"] === "red" ? ["trenes_operadores"] : ["trenes_cargas"], a => {
    const k = MED["trenes-cargas"], el = G("trenes-cargas"), ley = $("trenes-cargas-ley");
    $t("trenes-cargas").textContent = L.cargas(k);
    refrescarTabla("f-trenes-cargas");
    ley.hidden = k === "anio";
    if (k === "anio") return lineas(el, {anim: a, data: T.trenes_cargas, x: "anio", y0: 0, vf: L.millones1, yf: v => L.millones1(v).replace(/[.,]0/, ""), series: [{k: "toneladas", lab: L.toneladas, c: NAR, w: 3}]});
    const cl = [{k: "km_en_explotacion", lab: L.enUso, c: NAR, texto: tintaSobre(NAR)}, {k: "km_sin_operacion", lab: L.sinOperacion, c: css("--sol"), texto: tintaSobre(css("--sol"))}];
    leyenda("trenes-cargas-ley", cl);
    const angosto = el.clientWidth < 520;
    apiladasH(el, {anim: a, claves: cl, sinProv: true, minValor: 47, max: 8000, ticks: [0, 2000, 4000, 6000, 8000], ejeF: n0, tipF: L.km, izq: x => x ? 118 : 290,
      data: [...T.trenes_operadores].sort((p, q) => q.total_km - p.total_km).map(r => ({...r, codigo_indec: r.operador, territorio: angosto ? L.empresaCorta[r.operador] || L.empresa(r.operador) : L.empresa(r.operador)}))});
  }),
});
// "Ver tabla" de las ocho, con encabezados que se entienden. Cada par es [encabezado, columna del CSV]
const conNombres = (n, cols, antes = f => f) => cargarTabla(n).then(filas => antes(filas).map(r => Object.fromEntries([...("codigo_indec" in r ? [["codigo_indec", r.codigo_indec], ["territorio", r.territorio]] : []), ...cols.map(([t, k]) => [t, r[k]])])));
const alReves = f => f.slice().reverse();
TABLA_PROPIA["f-red-vial"] = () => conNombres("vial_red", [["red", "red"], ["pavimento (km)", "pavimento"], ["ripio (km)", "ripio"], ["tierra (km)", "tierra"], ["total (km)", "total"], ["pavimento (%)", "pct_pavimento"], ["ripio (%)", "pct_ripio"], ["tierra (%)", "pct_tierra"]], f => f.map(r => ({...r, red: L.red[r.red]})));
TABLA_PROPIA["f-red-vial-historia"] = () => conNombres("vial_historia", [["año", "anio"], ["pavimento (km)", "pavimento"], ["ripio (km)", "ripio"], ["tierra (km)", "tierra"], ["total (km)", "total"], ["pavimento (%)", "pct_pavimento"]], alReves);
TABLA_PROPIA["f-rutas-nacionales"] = () => conNombres("vial_rutas", [["ruta nacional", "ruta"], ["largo en el mapa (km)", "km"], ["cantidad de provincias", "provincias"], ["por dónde pasa", "recorrido"]], f => f.map(r => ({...r, ruta: String(r.ruta)})));
TABLA_PROPIA["f-red-vial-provincias"] = () => conNombres("vial_provincias", [["pavimento (km)", "pavimento_km"], ["pavimento de rutas nacionales (km)", "pavimento_nacional_km"], ["pavimento de rutas provinciales (km)", "pavimento_provincial_km"],
  ["ripio (km)", "ripio_km"], ["tierra (km)", "tierra_km"], ["total (km)", "total_km"], ["pavimento (%)", "pct_pavimento"], ["superficie (km²)", "superficie_km2"], ["pavimento cada 1.000 km² (km)", "pavimento_km_cada_1000_km2"]]);
TABLA_PROPIA["f-vias-historia"] = () => conNombres("trenes_vias", [["año", "anio"], ["vías, según Benedetti (km)", "vias_km"], ["vías, según Müller (km)", "vias_km_muller"], ["vías, según Regalsky (km)", "vias_km_regalsky"], ["rutas nacionales pavimentadas (km)", "rutas_nacionales_pavimentadas_km"]], alReves);
TABLA_PROPIA["f-vias-mapa"] = () => conNombres("trenes_vias_provincias", [["activas (km)", "activas_km"], ["abandonadas (km)", "abandonadas_km"], ["desmanteladas (km)", "desmanteladas_km"], ["total (km)", "total_km"]]);
TABLA_PROPIA["f-trenes-pasajeros"] = () => conNombres("trenes_pasajeros", [["año", "anio"], ["área metropolitana", "amba"], ["larga distancia", "larga_distancia"], ["regionales", "regionales"], ["turísticos", "turisticos"]], alReves);
TABLA_PROPIA["f-trenes-cargas"] = () => MED["trenes-cargas"] === "red"
  ? conNombres("trenes_operadores", [["año", "anio"], ["empresa", "operador"], ["en uso (km)", "km_en_explotacion"], ["sin operación (km)", "km_sin_operacion"], ["total (km)", "total_km"], ["sin operación (%)", "pct_sin_operacion"]])
  : conNombres("trenes_cargas", [["año", "anio"], ["toneladas", "toneladas"], ["toneladas-kilómetro", "toneladas_km"]], alReves);
};
