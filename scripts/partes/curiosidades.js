// Parte de datina.js que usa solo curiosidades.html (Curiosidades): los textos y los gráficos de sus fichas. Plan técnico, fase 5 (25 de noviembre
// de 2026): 03_construir_sitio.py la publica en sitio/partes/curiosidades.js, achicada como datina.js, y solo esa página la pide, antes de datina.js.
// Acá solo se anota: datina.js la corre con parte("curiosidades") antes de cambiarVista, después de todos los gráficos del núcleo, así que tiene a
// mano todo lo que datina.js definió antes. Lleva, en el orden en que estaban, las entradas de esta página que estaban en los objetos grandes
// de datina.js (DIB, MED, TABLA_PROPIA, las notas de TX que no lee la lupa y, si hay, las de LEAD que no usa ningún texto del núcleo),
// dentro de un Object.assign, o de textosParte para los textos (los suma a TX y los escribe en su lugar), y los nombres que solo usan
// ellas. Quedan en datina.js los textos que la lupa lee de TX en todas las páginas (los que nombra el índice del sitio, con los de LEAD
// que usan) y lo que leen otras páginas. Lo que se declara acá adentro queda para esta parte.
window.DATINA_PARTES = window.DATINA_PARTES || {};
window.DATINA_PARTES["curiosidades"] = () => {
// los textos de los gráficos (en inglés, scripts/en/partes/curiosidades.js)
const L = textosDe("curiosidades", {
  contextoNombres: (prov, anio) => `${prov || "Total del país"}, ${anio}. Diez nombres más frecuentes.`,
  carne: "Carne vacuna", carneCorta: "Vacuna", pollo: "Pollo", cerdo: "Cerdo", vino: "Vino", precio: "Precio", consumo: "Consumo",
  litros: v => n0(v) + " M l", litrosHab: v => n1(v) + " l", ejeLitros: v => v + " l", kilos: v => n1(v) + " M kg", eje: v => n0(v) + " M",
  yerba: "Yerba", cafe: "Café", exportada: "Exportada", otros: "Otros países", kg: v => n1(v) + " kg", ejeKg: v => v + " kg",
  pais: p => p === "Siria" ? "Siria (parcial)" : p, destino: p => p,
  faltan: f => `Faltan los datos de ${lista(f.map(([p, a]) => `${p} en ${lista(a)}`))}.`,
  consumoDe: d => `Consumo: ${n1(d.consumo_valor)} ${d.consumo_unidad}`,
});
textosParte({
  "precio-consumo-nota": `Precio: el precio promedio del Gran Buenos Aires de la planilla que el INDEC publica con el IPC, dividido por el IPC de esa región, promedio de cada año completo. ` +
    `Carne vacuna: promedio simple de asado, carne picada común, paleta, cuadril y nalga. Yerba: paquete de 500 gramos. Vino: vino común, por litro. El INDEC aclara que estos precios sirven para seguir la evolución en el tiempo. ` +
    `Consumo: en la carne, los kilos por habitante de todo el país. En la yerba y el vino, el total del país, sin dividir por habitante: lo que despachan los molinos y lo que se vende en el mercado interno. ` +
    `Cada serie con ${PCO.carne.ini}, el primer año completo de la planilla frente al IPC, = 100. Con tan pocos años no se calcula una correlación. Que dos cosas vayan en direcciones opuestas no prueba que una cause la otra.`,
  "nombres-nota": `Cantidad de veces que cada nombre fue inscripto como nombre de pila en el Registro Nacional de las Personas (RENAPER). El RENAPER publica los nombres sin tildes: Datina se las agrega con una tabla de equivalencias, y la tabla descargable trae las dos formas. Al elegir una provincia, el gráfico muestra sus diez nombres más frecuentes.`,
  "carne-nota": `Consumo aparente: lo que se produce, más lo que se importa, menos lo que se exporta, dividido por la población que estima el INDEC. No sale de preguntar qué se come en cada casa. ` +
    `Carne vacuna: cada mes se expresa como tasa anual y el valor de cada año es el promedio de sus meses. Solo se muestran años completos. ` +
    `Pollo y cerdo: la fuente los llama carne aviar y carne porcina. Sus cifras empiezan en ${cu.ca_ini} y en ${cu.ca_t_ini}. Las anteriores a 2015 las leímos de los gráficos de la fuente, que no publica la tabla, y pueden tener una décima de diferencia. ` +
    `El total suma las tres y puede diferir algo del que publica la Secretaría, que desde 2022 usa la población del último censo.`,
  "vino-nota": `Despachos de vino al mercado interno informados por el Instituto Nacional de Vitivinicultura (INV): lo que sale de las bodegas y las fraccionadoras hacia el comercio, no lo que se toma en las casas. ` +
    `Por persona cuenta a toda la población, también a los chicos. Hasta ${cu.vh_inv_fin} es la cifra que publica el INV. Desde ${cu.vino_ini}, Datina divide los despachos por la población que el INDEC estima para cada año. ` +
    `El INV publica también esos años, con otra población en varios de ellos: la mayor diferencia es la de ${cu.vh_peor_anio}, cuando nuestro cálculo da ${pct(Math.abs(cu.vh_peor))} ${cu.vh_peor < 0 ? "menos" : "más"}. ` +
    `La provincia es la de origen del vino, no la del lugar donde se consume.`,
  "yerba-nota": `Yerba: lo que despachan los molinos al mercado interno. Café: lo importado menos lo exportado, en los kilos con que pasa por la aduana: verde, tostado, soluble y preparaciones a base de café, que pueden traer azúcar o leche. ` +
    `Sin las preparaciones, el café de ${CY.anio} baja a ${n2(CY.cafe_sin_prep)} kilos por persona. No es exactamente lo que se toma: una parte puede quedar guardada de un año al otro. ` +
    `Un kilo de café y uno de yerba no rinden la misma cantidad de tazas. Pasado a grano verde con las equivalencias de la Organización Internacional del Café, y con las preparaciones contadas como soluble, el café por persona ` +
    `${CY.cafe_verde_var < 0 ? "bajó" : "subió"} ${pct(Math.abs(CY.cafe_verde_var))} en esos veinte años. Sin las preparaciones, ${CY.cafe_verde_sin_var < 0 ? "bajó" : "subió"} ${pct(Math.abs(CY.cafe_verde_sin_var))}. En kilos, sin pasarlo a grano verde y con las preparaciones, ${CY.cafe_var < 0 ? "bajó" : "subió"} ${pct(Math.abs(CY.cafe_var))}. ` +
    `El Instituto Nacional de la Yerba Mate no aclara si su cifra incluye la yerba que se importa ya elaborada, que en ${CY.anio} equivale al ${pct(CY.yerba_imp_pct)} de lo despachado. ` +
    `La población anterior a 2022 es la que el INDEC estimaba antes del último censo.`,
  "origen-cafe-yerba-nota": `La hoja verde se cuenta donde se cosecha. El Instituto Nacional de la Yerba Mate publica otro reparto, con más peso de Corrientes, porque cuenta la hoja donde se seca. ` +
    `También se importa yerba: ${n1(CY.yerba_imp)} millones de kilos en ${CY.anio}, sobre todo de ${lista(CY.yerba_imp_paises)}. En el café, el país es el de origen que informa la aduana, y se cuentan el verde, el tostado, el soluble y las preparaciones.`,
  "yerba-exportacion-nota": `Yerba canchada y elaborada. El país es el destino que se declara en la aduana. ` +
    (CY.exp_reservado ? `El INDEC reserva el destino del ${pct(CY.exp_reservado)} de los kilos de ${CY.anio}, por el secreto estadístico: está en la tabla y no en el gráfico. ` : "") +
    `El Instituto Nacional de la Yerba Mate publica un total algo distinto, con las declaraciones de los molinos.`,
  "yerba-paises-nota": `No es un ranking mundial: de Brasil y Paraguay, dos países donde se toma mucha yerba, no encontramos un total oficial. En la Argentina, es lo que despachan los molinos al mercado interno. ` +
    `En Uruguay, Chile y Líbano, lo importado menos lo exportado. Siria no informa sus importaciones: es solo lo que le vendió la Argentina. ` + (f => f.length ? L.faltan(f) + " " : "")(cyFaltan()) +
    `Para comparar, se promedian tres años y la población de todos sale del Banco Mundial, así que la cifra argentina no es igual a la de la ficha que compara el café y la yerba.`,
});
Object.assign(MED, {
  nombres: "F", carne: "comparadas", vino: "hab",
  "precio-consumo": "carne", yerba: "hab", "origen-cafe-yerba": "yerba", "yerba-exportacion": "anio", "yerba-paises": "hab",
});
// los ocho países con más peso y el resto en una sola barra. Lo que el INDEC reserva queda afuera: la nota dice cuánto es
const cyTop = filas => { const f = filas.filter(r => r.pais !== "Reservado").sort((a, b) => b.pct - a.pct), r = f.slice(8);
  return [...f.slice(0, 8).map((d, i) => ({codigo_indec: "x" + i, territorio: L.destino(d.pais), pct: d.pct})), ...(r.length ? [{codigo_indec: "x9", territorio: L.otros, pct: d3.sum(r, d => d.pct)}] : [])]; };
// "Ver tabla" sigue al botón elegido: por año o por país
TABLA_PROPIA["f-yerba-exportacion"] = () => cargarTabla(MED["yerba-exportacion"] === "pais" ? "yerba_exportacion_destinos" : "yerba_exportacion");
Object.assign(DIB, {
  nombres: a => {
    const cod = NOMBRES[prov] ? prov : "00";
    document.getElementById("contexto-nombres").textContent = L.contextoNombres(NOMBRES[prov], cu.nom_anio);
    barrasH(G("nombres"), {anim:a, data: T.nombres_top.filter(d => d.codigo_indec === cod && d.sexo === MED.nombres)
      .map(d => ({codigo_indec: d.nombre, territorio: d.mostrar || d.nombre, cantidad: d.cantidad})), k:"cantidad", vf: n0, af: n0, cambiaConProv: true});
  },
  // las tres carnes (2 de enero de 2027, pedido del autor): cada una con su línea, o una encima de la otra desde el primer año con las tres
  carne: a => { const el = G("carne"), suma = MED.carne === "sumadas";
    const series = [{k: "vacuna_kg", lab: L.carne, corto: L.carneCorta, c: NAR, w: 3}, {k: "aviar_kg", lab: L.pollo, c: FRI, ct: "--sol-texto", w: 3}, {k: "porcina_kg", lab: L.cerdo, c: css("--muted"), w: 2.4}];
    (suma ? areasApiladas : lineas)(el, {anim: a, data: suma ? T.consumo_carnes.filter(r => r.total_kg != null) : T.consumo_carnes, x: "anio", y0: 0, vf: L.kg, yf: L.ejeKg, series}); },
  vino: a => { const t = MED.vino === "total";
    lineas(G("vino"), {anim: a, data: t ? T.vino_mercado_interno.filter(r => r.millones_litros != null) : T.vino_mercado_interno, x: "anio", y0: 0, vf: t ? L.litros : L.litrosHab, yf: t ? L.eje : L.ejeLitros,
      series: [{k: t ? "millones_litros" : "litros_por_habitante", lab: L.vino, c: NAR, w: 3}]}); },
  // Mate y café (29 de diciembre de 2026)
  yerba: a => { const t = MED.yerba === "total", k = t ? "millones_kg" : "kg_por_habitante";
    lineas(G("yerba"), {anim: a, data: T.cafe_yerba, x: "anio", y0: 0, vf: t ? L.kilos : L.kg, yf: t ? L.eje : L.ejeKg,
      series: [{k: `yerba_${k}`, lab: L.yerba, c: NAR, w: 3}, {k: `cafe_${k}`, lab: L.cafe, c: FRI, ct: "--sol-texto", w: 3}]}); },
  "origen-cafe-yerba": a => { const y = MED["origen-cafe-yerba"] === "yerba", filas = T.origen_yerba_cafe.filter(r => r.producto === (y ? "Yerba" : "Café"));
    barrasH(G("origen-cafe-yerba"), {anim: a, data: y ? filas.map((r, i) => ({codigo_indec: "o" + i, territorio: r.lugar === "Capital" ? "Capital (Posadas)" : r.provincia === "Corrientes" ? `${r.lugar} (Corrientes)` : r.lugar, pct: r.pct}))
      : cyTop(filas.map(r => ({pais: r.lugar, pct: r.pct}))), k: "pct", vf: pct, af: pct, l: 210, lAngosto: 150, sinOrden: true, marcar: new Set(),
      corto: d => d.territorio.replace("Libertador General", "Lib. Gral.")}); },
  "yerba-exportacion": a => { refrescarTabla("f-yerba-exportacion"); const el = G("yerba-exportacion");
    if (MED["yerba-exportacion"] === "pais") return barrasH(el, {anim: a, data: cyTop(T.yerba_exportacion_destinos), k: "pct", vf: pct, af: pct, sinOrden: true, marcar: new Set()});
    lineas(el, {anim: a, data: T.yerba_exportacion, x: "anio", y0: 0, vf: L.kilos, yf: L.eje, series: [{k: "millones_kg", lab: L.exportada, c: NAR, w: 3}]}); },
  "yerba-paises": a => { const t = MED["yerba-paises"] === "total";
    barrasH(G("yerba-paises"), {anim: a, data: T.yerba_paises.map((r, i) => ({codigo_indec: "p" + i, territorio: L.pais(r.pais), ar: r.pais === "Argentina", v: t ? r.millones_kg : r.kg_por_habitante})),
      k: "v", vf: t ? v => L.kilos(v).replace(" kg", "") : L.kg, af: t ? L.eje : L.ejeKg, marcar: new Set(), color: d => d.ar ? css("--celeste-fuerte") : CELESTE_TENUE()}); },
  // actividad económica (etapa 25): el EMAE sin estacionalidad mes a mes, o cada sector en los últimos doce meses
  // "socios-que" y "valor-kilo" (los dibujos de externo.html) están en scripts/partes/externo.js: plan técnico, fase 5
  "precio-consumo": a => {
    const v = MED["precio-consumo"] || "carne";
    $t("precio-consumo").textContent = LEAD["precio-consumo"](v);
    lineas(G("precio-consumo"), {anim: a, data: T.precio_consumo.filter(r => r.producto === v), x: "anio", y0: 40, ref: 100, refLab: `${PCO[v].ini} = 100`, yf: x => x, vf: n0,
      xl: d => `${d.anio}<br><span class="suave">${L.consumoDe(d)}</span>`,
      series: [{k: "precio_real", lab: L.precio, c: NAR, w: 3}, {k: "consumo", lab: L.consumo, c: FRI, ct: css("--sol-texto"), w: 3}]});
  },
});
};
