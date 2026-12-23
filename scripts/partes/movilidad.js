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
  mapaRutas: r => `Mapa de las rutas nacionales, con la ruta ${r} resaltada`, mapaVias: "Mapa de las vías de tren activas, abandonadas y desmanteladas",
  sinMapa: "No se pudo cargar el mapa. Los datos están en la tabla.",
  rutaTexto: (r, km, ps) => `La ruta nacional ${r} mide ${n0(km)} km en el mapa de Vialidad Nacional y ${ps.length === 1 ? `está entera en ${ps[0]}` : `pasa por ${ps.length} ${ps.includes("CABA") ? "jurisdicciones" : "provincias"}: ${lista(ps)}`}.` +
    (r === VRT[0][0] ? ` Es la más larga del país. Le siguen ${lista(VRT.slice(1, 4).map(x => `la ${x[0]} (${n0(x[1])} km)`))}.` : ""),
  largas: () => `Las tres rutas nacionales más largas son ${lista(VRT.slice(0, 3).map(x => `la ${x[0]} (${n0(x[1])} km)`))}. Las ${VIAL.rutas.n} rutas numeradas suman ${n0(VIAL.rutas.km)} km. ` +
    `La que pasa por más provincias es la ${VRT[0][0]}, con ${VRT[0][2].length}.`,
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
  viasMapa: k => `El Instituto Geográfico Nacional registra ${n0(TMP.total)} km de vías: ${n0(TMP.activas)} activas (${pct(TMP.pct_activas)}), ${n0(TMP.abandonadas)} abandonadas y ${n0(TMP.desmanteladas)} desmanteladas. ` +
    (k === "mapa" ? "" : `Las provincias con más vías activas son ${lista(TMP.mas.map(([t, v]) => `${t} (${n0(v)} km)`))}. `) +
    (TMP.sin.length ? `${lista(TMP.sin)} no ${TMP.sin.length > 1 ? "tienen" : "tiene"} ninguna activa.` : ""),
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
    `El trazado incluye los tramos que atraviesan ciudades. En la ruta 3 no se cuenta el cruce del estrecho de Magallanes ni el tramo que pasa por Chile. No entran las rutas provinciales, los accesos ni las variantes. En el mapa se puede tocar una ruta para elegirla.`,
  "red-vial-provincias": L.vialProv("km"),
  "red-vial-provincias-nota": `Suma las rutas nacionales y las provinciales que pasan por cada provincia, según el Consejo Vial Federal al ${VIAL.fecha}. CABA no figura en sus cuadros. No están los caminos rurales de los municipios. ` +
    `Cada provincia decide qué caminos forman su red, y por eso el porcentaje pavimentado no se compara con exactitud: una provincia que incluye muchos caminos de tierra queda con un porcentaje menor. En Tierra del Fuego la superficie es la de la isla, sin la Antártida ni las islas del Atlántico Sur.`,
  "vias-historia": L.viasTexto("vias"),
  "vias-historia-nota": `El gráfico une los diez años que reúne un trabajo del geógrafo Alejandro Benedetti, con datos de Juan Roccatagliata y de la Secretaría de Transporte. Otros estudios dan cifras parecidas, no iguales: están en la tabla, cada uno en su columna. ` +
    `No encontramos una serie oficial completa. No se puede seguir la línea hasta hoy con los datos actuales, porque cuentan otra cosa: el mapa de la ficha siguiente mide el trazado, y la Comisión Nacional de Regulación del Transporte, solo las vías de carga. ` +
    `Las rutas son las nacionales pavimentadas, sin las provinciales. La baja del total de localidades mide las que se quedaron sin servicio, no las que desaparecieron.`,
  "vias-mapa": L.viasMapa("mapa"),
  "vias-mapa-nota": `El largo se mide sobre el trazado del mapa del Instituto Geográfico Nacional, que no dice de qué fecha es. "Activa" es el estado que le da el Instituto a la vía y no dice que hoy pase un tren: según la Comisión Nacional de Regulación del Transporte, el ${pct(TREN.red_cargas.pct_sin)} de las vías de carga ` +
    `no tenía operación en ${TREN.red_cargas.anio}. "Desmantelada" es la vía que se levantó. El mapa no incluye los subtes.`,
  "trenes-pasajeros": L.pasajeros("amba"),
  "trenes-pasajeros-nota": `Cuenta los pasajeros que pagaron boleto, y no personas distintas: quien viaja dos veces suma dos. Quien viaja sin pagar no figura. No es lo mismo que las tarjetas SUBE del primer capítulo, que cuentan cada tarjeta una vez por día. El área metropolitana suma las líneas Mitre, Sarmiento, Roca, San Martín, Belgrano Norte, Belgrano Sur, Urquiza y Tren de la Costa. ` +
    `Los regionales empiezan en ${TREN.regionales.ini[0]}: antes la fuente trae como mucho un servicio por año, en Salta o en Entre Ríos. Los trenes turísticos están en la tabla. El gráfico muestra solo años completos. La baja de 2020 coincide con las restricciones de la pandemia.`,
  "trenes-cargas": L.cargas("anio"),
  "trenes-cargas-nota": `Las toneladas suman lo que informan todas las empresas de carga, y el gráfico muestra solo años completos. Las vías de cada empresa son las de su red de cargas, en uso o sin operación, según la Comisión Nacional de Regulación del Transporte. ` +
    `No incluyen las que usan solo los trenes de pasajeros del área metropolitana. TAC es Trenes Argentinos Cargas, la empresa estatal que opera las líneas Belgrano, San Martín y Urquiza.`,
});
Object.assign(MED, {"red-vial": "km", "rutas-nacionales-vista": "mapa", "ruta-nacional": VRT[0][0], "red-vial-provincias": "km", "vias-historia": "vias", "vias-mapa": "mapa", "trenes-pasajeros": "amba", "trenes-cargas": "anio"});
const SUPERFICIES = () => [{k: "pavimento", lab: L.pavimento, c: NAR, texto: tintaSobre(NAR)}, {k: "ripio", lab: L.ripio, c: css("--sol"), texto: tintaSobre(css("--sol"))},
  {k: "tierra", lab: L.tierra, c: "#C9CFD6", texto: tintaSobre("#C9CFD6")}];
// las rutas y las vías sobre el mapa de las provincias. cfg.capa: "rutas" (la elegida, resaltada, y tocar otra la elige) o "vias" (un color por estado)
let TOPO_TRANSP = null;
const cargarTransporte = () => TOPO_TRANSP ? Promise.resolve(TOPO_TRANSP) : d3.json(RAIZ + "datos/transporte.topo.json").then(t => (TOPO_TRANSP = t));
function mapaTrazos(el, cfg) {
  if (!GEO || !TOPO_TRANSP) {
    if (!el.querySelector("svg")) esperando(el);
    Promise.all([cargarGeo(), cargarTransporte()]).then(() => cfg.sigue() && mapaTrazos(el, cfg)).catch(() => sinDatos(el, L.sinMapa));
    return;
  }
  const w = Math.min(560, Math.max(300, el.clientWidth)), h = Math.round(w * 1.55);
  el.innerHTML = ""; el.removeAttribute("aria-busy"); el.resaltar = () => {};
  const svg = d3.select(el).append("svg").attr("viewBox", `0 0 ${w} ${h}`).attr("role", "img").style("overflow", "hidden").attr("aria-label", cfg.nombre);
  const camino = d3.geoPath(d3.geoMercator().fitExtent([[6, 6], [w - 6, h - 6]], GEO));
  svg.append("g").selectAll("path").data(GEO.features).join("path").attr("d", camino).attr("fill", css("--superficie-2")).attr("stroke", css("--borde")).attr("stroke-width", .8);
  const trazos = topojson.feature(TOPO_TRANSP, TOPO_TRANSP.objects[cfg.capa]).features;
  const g = svg.append("g").attr("fill", "none").attr("stroke-linejoin", "round").attr("stroke-linecap", "round");
  const linea = (sel, c, ancho) => sel.attr("d", camino).attr("stroke", c).attr("stroke-width", ancho);
  if (cfg.capa === "vias") cfg.estados.forEach(e => linea(g.append("path").datum(trazos.find(f => f.properties.e === e.id)), e.c, e.ancho));
  else {
    const filas = new Map(cfg.filas.map(r => [r.ruta, r])), rutas = trazos.filter(f => filas.has(f.properties.r));
    linea(g.selectAll("path").data(rutas).join("path"), css("--celeste"), 1.1);
    const elegida = rutas.find(f => f.properties.r === cfg.elegida);
    linea(g.append("path").datum(elegida), "#fff", 5.5);
    linea(g.append("path").datum(elegida), NAR, 3);
    // un trazo invisible y ancho sobre cada ruta, para señalarla o tocarla. Con el teclado se elige en la lista de arriba
    linea(svg.append("g").attr("fill", "none").selectAll("path").data(rutas).join("path"), "transparent", 11).style("pointer-events", "stroke").style("cursor", "pointer")
      .on("pointermove", (ev, f) => { const r = filas.get(f.properties.r), [x, y] = d3.pointer(ev, el); mostrarTip(el, L.rutaTip(r.ruta, r.km, r.recorrido.split(", ")), x, y); })
      .on("pointerleave", ocultarSiMouse)
      .on("click", (ev, f) => cfg.elegir(f.properties.r));
  }
  if (cfg.anim) aparecer(g);
  const fi = el.closest(".ficha"), bi = fi?.querySelector(".accion.imagen"); if (bi) bi.hidden = !fuenteImagen(fi);
}
const selRuta = $("ruta-nacional-sel");
Object.assign(DIB, {
  "red-vial": conTablas("red-vial", ["vial_red"], a => {
    const p = MED["red-vial"] === "pct", cl = SUPERFICIES().map(c => p ? {...c, k: "pct_" + c.k} : c);
    leyenda("red-vial-ley", cl);
    apiladasH(G("red-vial"), {anim: a, claves: cl, sinProv: true, fuerte: d => d.codigo_indec === "las dos", data: T.vial_red.map(r => ({...r, codigo_indec: r.red, territorio: L.red[r.red]})),
      ...(p ? {valF: pct} : {minValor: 47, max: 250000, ticks: [0, 100000, 200000], ejeF: L.km, tipF: L.km})});
  }),
  "red-vial-historia": conTablas("red-vial-historia", ["vial_historia"], a => {
    leyenda("red-vial-historia-ley", SUPERFICIES());
    columnasApiladas(G("red-vial-historia"), {anim: a, data: T.vial_historia, claves: SUPERFICIES(), cadaTick: .5, l: 52, af: n0, vf: n0, unidad: L.kmUnidad});
  }),
  "rutas-nacionales": conTablas("rutas-nacionales", ["vial_rutas"], a => {
    const el = G("rutas-nacionales"), mapa = MED["rutas-nacionales-vista"] === "mapa", filas = T.vial_rutas;
    if (!selRuta.options.length) {
      selRuta.innerHTML = [...filas].sort((p, q) => p.ruta - q.ruta).map(r => `<option value="${r.ruta}">${L.ruta(r.ruta)}</option>`).join("");
      selRuta.value = MED["ruta-nacional"];
    }
    selRuta.closest("label").hidden = !mapa;
    const r = filas.find(f => String(f.ruta) === String(MED["ruta-nacional"]));
    $t("rutas-nacionales").textContent = mapa ? L.rutaTexto(String(r.ruta), r.km, r.recorrido.split(", ")) : L.largas();
    if (!mapa) return barrasH(el, {anim: a, marcar: new Set(), k: "km", vf: n0, af: n0, nt: 4, l: 80, lAngosto: 72,
      data: filas.slice(0, 15).map(f => ({...f, codigo_indec: "r" + f.ruta, territorio: L.ruta(f.ruta)})), tip: d => L.rutaTip(d.ruta, d.km, d.recorrido.split(", "))});
    mapaTrazos(el, {anim: a, capa: "rutas", filas: filas.map(f => ({...f, ruta: String(f.ruta)})), elegida: String(r.ruta), nombre: L.mapaRutas(r.ruta), sigue: () => MED["rutas-nacionales-vista"] === "mapa",
      elegir: x => { MED["ruta-nacional"] = selRuta.value = x; DIB["rutas-nacionales"](false); }});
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
  "vias-mapa": conTablas("vias-mapa", ["trenes_vias_provincias"], a => {
    const k = MED["vias-mapa"], el = G("vias-mapa");
    const cl = [{k: "activas_km", id: "activa", lab: L.activas, c: NAR, ancho: 1.8, texto: tintaSobre(NAR)}, {k: "abandonadas_km", id: "abandonada", lab: L.abandonadas, c: css("--sol"), ancho: 1.4, texto: tintaSobre(css("--sol"))},
      {k: "desmanteladas_km", id: "desmantelada", lab: L.desmanteladas, c: "#8A94A0", ancho: 1.1, texto: tintaSobre("#8A94A0")}];
    leyenda("vias-mapa-ley", cl);
    $t("vias-mapa").textContent = L.viasMapa(k);
    if (k === "mapa") return mapaTrazos(el, {anim: a, capa: "vias", estados: [cl[2], cl[1], cl[0]], nombre: L.mapaVias, sigue: () => MED["vias-mapa"] === "mapa"});
    apiladasH(el, {anim: a, claves: cl, data: T.trenes_vias_provincias.filter(r => r.total_km > 0), minValor: 47, max: 13000, ticks: [0, 4000, 8000, 12000], ejeF: n0, tipF: L.km});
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
