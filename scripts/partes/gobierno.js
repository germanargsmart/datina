// Parte de datina.js que usa solo gobierno.html (Gobierno): los textos y los gráficos de sus fichas. Plan técnico, fase 5 (25 de noviembre
// de 2026): 03_construir_sitio.py la publica en sitio/partes/gobierno.js, achicada como datina.js, y solo esa página la pide, antes de datina.js.
// Acá solo se anota: datina.js la corre con parte("gobierno") antes de cambiarVista, después de todos los gráficos del núcleo, así que tiene a
// mano todo lo que datina.js definió antes. Lleva, en el orden en que estaban, las entradas de esta página que estaban en los objetos grandes
// de datina.js (DIB, MED, TABLA_PROPIA, las notas de TX que no lee la lupa y, si hay, las de LEAD que no usa ningún texto del núcleo),
// dentro de un Object.assign, o de textosParte para los textos (los suma a TX y los escribe en su lugar), y los nombres que solo usan
// ellas. Quedan en datina.js los textos que la lupa lee de TX en todas las páginas (los que nombra el índice del sitio, con los de LEAD
// que usan) y lo que leen otras páginas. Lo que se declara acá adentro queda para esta parte.
window.DATINA_PARTES = window.DATINA_PARTES || {};
window.DATINA_PARTES["gobierno"] = () => {
// los textos de los gráficos de esta página (rótulos, cuadros al pasar el mouse y lo que escribe un dibujo): en inglés,
// scripts/en/partes/gobierno.js los reemplaza por los suyos, con las mismas claves (docs/roadmap/INGLES.md). Los nombres de las provincias,
// de los rubros del gasto y de los impuestos se comparan en castellano, como vienen en las tablas
const L = TXP.gobierno = {
  pais: v => `País ${v}`,
  todoElPais: "Todo el país",
  millonesM, ejeM, billones, milDeuda, pesosDeuda, mesPer,
  // una jurisdicción que todavía no publicó el año de la ficha, con su año al lado del nombre
  conAnio: (t, a) => `${t} (${a})`,
  rubro: n => n,
  // las finanzas de las provincias: el texto de cada vista
  fiscalTexto: (k, fz, ord) => k === "autonomia"
    ? `En ${fz.anio}, los recursos propios, sobre todo impuestos provinciales y regalías, fueron el ${pct(fz.top_v)} de los ingresos de ${fz.top} y el ${pct(fz.low_v)} de los de ${fz.low}. La mediana de ${fz.mediana_n === 24 ? "las 24 jurisdicciones" : `las ${fz.mediana_n} jurisdicciones con datos de ${fz.anio}`} fue de ${pct(fz.mediana)}, contra ${pct(fz.mediana_ini)} en ${fz.ini}. El resto de los ingresos llega de la Nación, por coparticipación y otras transferencias.${Object.entries(fz.atrasadas).map(([p, a]) => ` ${p} todavía no publicó ${fz.anio}: figura con ${a}.`).join("")}`
    : k === "resultado"
    ? `En ${fz.anio}, ${fz.superavit} jurisdicciones cerraron con superávit financiero y ${fz.deficit} con déficit. El mayor superávit, en proporción a sus ingresos, fue el de ${ord[0].territorio} (${sg(ord[0].resultado)}) y el mayor déficit, el de ${ord[ord.length - 1].territorio} (${sg(ord[ord.length - 1].resultado)}).${Object.entries(fz.atrasadas).map(([p, a]) => ` ${p} figura con ${a}.`).join("")}`
    : `En ${fz.anio}, los sueldos y cargas sociales fueron el ${pct(ord[0].personal)} del gasto de ${ord[0].territorio} y el ${pct(ord[ord.length - 1].personal)} del de ${ord[ord.length - 1].territorio}.${Object.entries(fz.atrasadas).map(([p, a]) => ` ${p} figura con ${a}.`).join("")}`,
  // coparticipación
  copaProvHab: fp => ` En ${fp.territorio}, ${n2(fp.por_habitante / 1e6)} millones de pesos por habitante${conVeces(fp.por_habitante, CPA.pais_hab)}.`,
  copaTipHab: d => `<b>${d.territorio}</b><br>${n0(d.por_habitante)} pesos por habitante en ${CPA.anio}<br>` +
    `${billones(d.millones)}<br>${pct(d.pct_ingresos)} de sus ingresos`,
  copaProvPct: fp => ` En ${fp.territorio}, el ${pct(fp.pct_ingresos)}${fp.anio !== CPA.anio ? ` en ${fp.anio}` : ""}. En ${CPA.ini}, el ${pct(fp.pct_ingresos_ini)}.`,
  copaTipPct: d => `<b>${d.territorio}</b><br>${pct(d.pct_ingresos)} de sus ingresos en ${d.anio}<br>En ${CPA.ini}, ${pct(d.pct_ingresos_ini)}`,
  // la deuda de las provincias
  acreedores: [["pct_bonos", "Bonos"], ["pct_organismos", "Organismos internacionales"], ["pct_nacion", "Gobierno nacional y fondos fiduciarios"],
    ["pct_bancos_otros", "Bancos y otros"]],
  dprProvAcr: fp => ` En ${fp.territorio}, el ${pct(fp.pct_bonos)} era en bonos y el ${pct(fp.pct_nacion)}, con el Gobierno nacional.`,
  dprProvHab: fp => ` En ${fp.territorio}, ${pesosDeuda(fp.por_habitante)} por habitante${conVeces(fp.por_habitante, DPR.pais_hab)}.`,
  dprTip: d => `<b>${d.territorio}</b><br>${pesosDeuda(d.por_habitante)} por habitante al ${DPR.fecha_txt}<br>${billones(d.millones)} en total<br>` +
    `${pct(d.pct_bonos)} en bonos`,
  // las cuentas de la Nación
  gastoCorto: t => t.replace("Jubilaciones, pensiones y otras prestaciones sociales", "Prestaciones sociales").replace("Transferencias corrientes a las provincias", "A provincias")
    .replace("Otros gastos de funcionamiento", "Otros de funcionamiento"),
  gastoTip: d => `<b>${d.territorio}</b><br>${pct(d.pct)} del gasto primario de ${GBN.anio}<br>${pct2(d.pbi)} del PBI<br>${billones(d.millones)}`,
  primario: "Resultado primario", primarioCorto: "Primario", financiero: "Resultado financiero", financieroCorto: "Financiero",
  // la recaudación
  recaudacion: "Recaudación nacional", recaudacionCorto: "Recaudación",
  impCorto: t => t.replace("Aportes y contribuciones a la seguridad social", "Seguridad social").replace("Derechos de importación y tasa de estadística", "Derechos de importación")
    .replace("Débitos y créditos bancarios", "Débitos y créditos"),
  impTip: d => `<b>${d.territorio}</b><br>${pct(d.pct)} de lo recaudado<br>${billones(d.millones)} en doce meses`,
  // la deuda de la Nación
  deudaXl: r => r.periodo.includes("T") ? `${["primer", "segundo", "tercer", "cuarto"][+r.periodo[0] - 1]} trimestre de ${r.periodo.slice(2)}` : `fin de ${r.periodo}`,
  deuda: "Deuda bruta", deudaCorto: "Deuda",
  // el empleo público
  dotEje: v => v === 0 ? "0" : n0(v / 1e3) + " mil",
  dotTotal: "Total", dotAdm: "Administración pública nacional", dotAdmCorto: "Administración", dotEmp: "Empresas y sociedades del Estado", dotEmpCorto: "Empresas",
  empProv: fp => ` En ${fp.territorio}, ${n1(fp.cada_1000)}${conVeces(fp.cada_1000, GBC.cada_1000)}: ${n0(fp.cargos)} cargos.`,
  empTip: d => `<b>${d.territorio}</b><br>${n1(d.cada_1000)} cargos cada 1.000 habitantes<br>${n0(d.cargos)} cargos en ${GBC.anio}<br>En ${GBC.inicio}, ${n0(d.cargos_inicio)}`,
  // los impuestos provinciales
  impProv: fp => ` En ${fp.territorio}, ${n0(fp.por_habitante)} pesos por habitante${conVeces(fp.por_habitante, GBP.pais)}, y el ${pct(fp.pct_ingresos_brutos)} de ingresos brutos.`,
  impProvTip: d => `<b>${d.territorio}</b><br>${n0(d.por_habitante)} pesos por habitante en ${GBP.anio}<br>${billones(d.millones)}<br>${pct(d.pct_ingresos_brutos)} de ingresos brutos`,
  // la presión tributaria provincial (23 de diciembre de 2026): el texto de cada vista, con lo de la provincia elegida al final
  presTexto: (v, P) => v === "iibb"
    ? `Ingresos brutos, el impuesto que más recaudan las provincias, fue el ${pct(P.pais_iibb)} de su producto en ${P.anio}${P.faltan.length ? `, sin contar ${lista(P.faltan)}` : ""}. ` +
      `Iba del ${pct(P.bajo_iibb[1])} en ${P.bajo_iibb[0]} al ${pct(P.top_iibb[1])} en ${P.top_iibb[0]}.`
    : v === "serie"
    ? `Lo que recaudan las provincias y CABA de impuestos propios pasó del ${pct(P.pais_ini)} de su producto en ${P.ini} al ${pct(P.pais)} en ${P.anio}. ` +
      `El máximo de la serie fue el ${pct(P.max)}, en ${P.max_anio}.`
    : v === "doce"
    ? `En los 12 meses de ${P.doce_desde} a ${P.doce_hasta}, las provincias y CABA recaudaron de impuestos propios el ${pct(P.pais_12m)} de su producto. ` +
      `Iba del ${pct(P.bajo_12m[1])} en ${P.bajo_12m[0]} al ${pct(P.top_12m[1])} en ${P.top_12m[0]}.`
    : `En ${P.anio}, las provincias y CABA recaudaron de impuestos propios el ${pct(P.pais)} de su producto${P.faltan.length ? `, sin contar ${lista(P.faltan)}` : ""}. ` +
      `Iba del ${pct(P.bajo[1])} en ${P.bajo[0]} al ${pct(P.top[1])} en ${P.top[0]}. En ${P.ini} era el ${pct(P.pais_ini)}.`,
  presProv: (v, fp, P) => v === "serie" ? ` En ${fp.territorio}, el ${pct(fp.ini)} en ${P.ini} y el ${pct(fp.ult)} en ${fp.ult_anio}.`
    : ` En ${fp.territorio}, el ${pct(fp[{iibb: "pct_iibb", doce: "pct_12m"}[v] || "pct_total"])}.`,
  presSinDato: (fp, P) => ` ${fp.territorio} no tiene datos completos de ${P.anio}.`,
  presTip: (v, P) => d => `<b>${d.territorio}</b><br>${pct(d.v)} de su producto ${v === "doce" ? `de ${P.doce_desde} a ${P.doce_hasta}` : `en ${P.anio}`}<br>` +
    `${billones(v === "doce" ? d.recaudacion_12m : v === "iibb" ? d.iibb_millones : d.recaudacion_millones)} recaudados`,
  presPais: "Provincias y CABA", nomProv: t => t, presPaisCorto: "País",
};
textosParte({
  "cuentas-nacion-nota": `Informe mensual de ingresos y gastos del Sector Público Nacional ` +
    `no Financiero de la Secretaría de Hacienda, en base caja: lo que efectivamente entra y sale cada mes. Como parte del PBI a precios corrientes del ` +
    `INDEC de cada año completo, y los últimos años del PBI son provisorios. Los ingresos son los que le quedan a la Nación: lo que se reparte en forma ` +
    `automática con las provincias por la coparticipación no está. Las utilidades que transfiere el Banco Central no cuentan como ingreso, y los intereses ` +
    `son netos de los que se paga el propio Estado. Las transferencias corrientes a las provincias son las que no son automáticas. ` +
    `Los ingresos de enero de 2026 incluyen la venta de las acciones del Estado en centrales hidroeléctricas.`,
  "recaudacion-nota": `Recursos tributarios nacionales de la Dirección Nacional de Investigaciones y Análisis ` +
    `Fiscal: lo que cobran la ARCA y otros organismos nacionales, antes de repartir entre la Nación y las provincias. Como parte del PBI a precios ` +
    `corrientes del INDEC de cada año completo. La variación de lo que va del año descuenta la inflación con el índice de precios al consumidor del INDEC. La ley de ` +
    `coparticipación reparte con las provincias casi todos los impuestos nacionales, pero no los derechos de exportación y de importación.`,
  "deuda-nota": `Deuda bruta de la Administración Central según la Secretaría de Finanzas: la deuda en situación de pago normal, ` +
    `los atrasos y la deuda que todavía no entró en las reestructuraciones, también la que tienen otros organismos del propio Estado. Como parte del ` +
    `PBI, como la publica la Secretaría para cada fin de año y para cada trimestre del año en curso. No incluye la deuda de las provincias ni la del ` +
    `Banco Central.`,
  "empleo-publico-nota": `Cargos ocupados en las administraciones públicas provinciales (administración ` +
    `central, organismos descentralizados y cuentas especiales) del personal permanente y temporario, según la Dirección Nacional de Asuntos ` +
    `Provinciales, con la población que proyecta el INDEC para el mismo año. Cuenta cargos, no personas: alguien puede tener dos cargos. Cada provincia informa los suyos` +
    (GBC.presupuestados.length ? `, y ${lista(GBC.presupuestados)} ${GBC.presupuestados.length > 1 ? "informan" : "informa"} los cargos ` +
      `presupuestados en lugar de los ocupados` : "") + `. La vista de la Nación es la dotación de la administración pública nacional, las empresas y ` +
    `las sociedades del Estado que publica el INDEC: no incluye las universidades, el sistema de ciencia y tecnología, el servicio exterior ni el ` +
    `personal militar y de seguridad, y tiene meses con datos estimados por el INDEC.`,
  "impuestos-provinciales-nota": `Recursos tributarios de origen provincial: ingresos ` +
    `brutos, inmobiliario, sellos, automotor y otros, según la Dirección Nacional de Asuntos Provinciales, que replica lo que publica la dirección de ` +
    `rentas de cada provincia. Por habitante con la población que proyecta el INDEC para el mismo año. Las provincias no cobran los mismos impuestos: en algunas, el automotor lo ` +
    `cobran los municipios. Las finanzas de cada provincia, con lo que recibe de la Nación, están en la ficha siguiente.`,
  "coparticipacion-nota": `Tributos de origen nacional del esquema ahorro inversión financiamiento ` +
    `de cada provincia, según el Ministerio de Economía: la coparticipación federal de impuestos (Ley 23.548, con la parte que la Ley 26.075 destina ` +
    `a educación) y otros impuestos nacionales que se reparten por ley. No incluye lo que pasa por el presupuesto nacional, como los ATN y las demás ` +
    `transferencias no automáticas, que están en Instituciones políticas. El reparto entre provincias no sigue a la población: la Ley 23.548, de 1988, ` +
    `fija un porcentaje para cada una. CABA y Tierra del Fuego, que en 1988 no eran provincias, reciben su parte de la que le toca a la Nación, con ` +
    `porcentajes que fijan otras normas: los de CABA cambiaron en 2016 y en 2020. En pesos de cada año. Por habitante, con la población del INDEC de ese año.`,
  "deuda-provincias-nota": `Stock de deuda pública de cada provincia y de CABA al ` +
    `${DPR.fecha_txt}, en pesos, según la Subsecretaría de Coordinación Fiscal Provincial del Ministerio de Economía. Los datos son preliminares y ` +
    `pueden revisarse. No incluye la deuda flotante ni la contingente, y los bonos van a su valor residual, como aclara la fuente. El Gobierno ` +
    `nacional incluye dos fondos fiduciarios nacionales, el Fondo Fiduciario Federal de Infraestructura Regional y el Fondo Fiduciario para el ` +
    `Desarrollo Provincial. Bancos y otros incluye lo que la fuente llama deuda consolidada. Por habitante, con la población del INDEC de ${DPR.anio}.` +
    (DPR.faltan.length ? ` ${lista(DPR.faltan)} no ${DPR.faltan.length > 1 ? "informaron" : "informó"} su deuda de esa fecha: ${DPR.faltan.length > 1 ? "quedan" : "queda"} sin dato.` : ""),
  "presion-tributaria-nota": `Recursos tributarios de origen provincial según la Dirección Nacional de Asuntos Provinciales (ingresos brutos, ` +
    `inmobiliario, sellos, automotor y otros) sobre el producto bruto geográfico de cada provincia a precios corrientes. El producto sale de la ` +
    `desagregación provincial del valor agregado bruto de la CEPAL, a precios de 2004, pasada a precios corrientes rama por rama con los precios ` +
    `implícitos de las cuentas nacionales del INDEC, y llevada a precios de mercado con la relación entre el PIB y el valor agregado del país. Los ` +
    `impuestos sobre los productos no se publican por provincia: se reparten como el valor agregado. La CEPAL da sus datos de ${PRT.anio} como ` +
    `preliminares y los de ${PRT.anio - 1} como provisorios. Los últimos 12 meses van de ${PRT.doce_desde} a ${PRT.doce_hasta}, sobre el PIB del ` +
    `INDEC del ${PRT.doce_pbg_desde} al ${PRT.doce_pbg_hasta}, repartido entre las provincias como en ${PRT.anio}. No incluye las tasas ni los ` +
    `impuestos municipales: donde un impuesto, como el automotor, lo cobran los municipios, la provincia recauda menos sin que se pague menos.` +
    (PRT.faltan.length ? ` ${lista(PRT.faltan)} no ${PRT.faltan.length > 1 ? "tienen" : "tiene"} datos completos de ${PRT.anio} en la Dirección Nacional de Asuntos Provinciales y no ${PRT.faltan.length > 1 ? "entran" : "entra"} en el total de ese año.` : ""),
  "fiscal-nota": `Administración pública no financiera de cada provincia, ejecución del año completo según el Ministerio de Economía. Recursos propios: ingresos corrientes menos los tributos de origen nacional, como la coparticipación, y las transferencias, más los recursos propios de capital, sobre los ingresos totales. Incluye impuestos provinciales y regalías. Resultado financiero: ingresos totales menos gastos totales, sobre los ingresos totales. Gasto en personal: sueldos y cargas sociales sobre el gasto total. La serie desde ${R.fiscal.ini} está en el explorador de cruces.` +
    Object.entries(R.fiscal.atrasadas).map(([p, a]) => ` ${p} todavía no publicó ${R.fiscal.anio}: figura con ${a}.`).join(""),
});
Object.assign(MED, {
  fiscal: "autonomia",
  "presion-tributaria": "total",
});
Object.assign(DIB, {
  // la presión tributaria provincial (23 de diciembre de 2026): las provincias en barras, con la línea del país, o la serie desde 2004 del país y
  // de la provincia elegida, que llega aparte (presion_tributaria_serie)
  "presion-tributaria": a => {
    const v = MED["presion-tributaria"], el = G("presion-tributaria"), P = PRT;
    if (v === "serie") return conTablas("presion-tributaria", ["presion_tributaria_serie"], b => {
      const s = T.presion_tributaria_serie, pa = s.filter(r => r.codigo_indec === "00"), pv = s.filter(r => r.codigo_indec === prov && r.pct_total != null);
      let txt = L.presTexto(v, P);
      if (pv.length) txt += L.presProv(v, {territorio: pv[0].territorio, ini: pv[0].pct_total, ult: pv[pv.length - 1].pct_total, ult_anio: pv[pv.length - 1].anio}, P);
      $t("presion-tributaria").textContent = txt;
      const porAnio = Object.fromEntries(pv.map(r => [r.anio, r.pct_total]));
      const series = [{k: "pais", lab: L.presPais, corto: L.presPaisCorto, c: NAR}];
      if (pv.length) series.push({k: "prov", lab: L.nomProv(pv[0].territorio), c: FRI});
      lineas(el, {anim: b, data: pa.map(r => ({anio: r.anio, pais: r.pct_total, prov: porAnio[r.anio] ?? null})), x: "anio", y0: 0, vf: pct, yf: v => n0(v) + "%", series});
    })(a);
    const k = {iibb: "pct_iibb", doce: "pct_12m"}[v] || "pct_total", ref = {iibb: P.pais_iibb, doce: P.pais_12m}[v] ?? P.pais;
    const fp = T.presion_tributaria.find(r => r.codigo_indec === prov);
    let txt = L.presTexto(v, P);
    if (fp) txt += fp[k] == null ? L.presSinDato(fp, P) : L.presProv(v, fp, P);
    $t("presion-tributaria").textContent = txt;
    barrasH(el, {anim: a, data: T.presion_tributaria.filter(r => r[k] != null).map(r => ({...r, v: r[k]})), k: "v", vf: pct, af: v => n0(v) + "%",
      ref, refLab: L.pais(pct(ref)), tip: L.presTip(v, P)});
  },
  fiscal: a => {
    const k = MED.fiscal, d = T.fiscal_provincias, fz = R.fiscal, ord = [...d].sort((p, q) => q[k] - p[k]);
    document.querySelector('[data-t="fiscal"]').textContent = L.fiscalTexto(k, fz, ord);
    // la jurisdicción que todavía no publicó el año de la ficha va con su año al lado del nombre (E12, 27 de octubre de 2026)
    barrasH(G("fiscal"), {anim:a, data: d.map(r => fz.atrasadas[r.territorio] ? {...r, territorio: L.conAnio(r.territorio, fz.atrasadas[r.territorio])} : r), k, vf: v => (k === "resultado" && v > 0 ? "+" : "") + pct(v), af: v => v + "%",
      color: k === "resultado" ? (r => r.resultado < 0 ? css("--sol") : css("--celeste")) : null});
  },
});
Object.assign(MED, {
  "cuentas-nacion": "resultado",
  recaudacion: "impuesto",
  "empleo-publico": "prov",
  coparticipacion: "hab",
  "deuda-provincias": "hab",
});
Object.assign(DIB, {
  // la coparticipación (plan de mejora, etapa 4): por habitante, solo las jurisdicciones con el año de la ficha, o en % de los ingresos de
  // las 24, la que todavía no publicó ese año con el suyo al lado del nombre (como en la ficha anterior)
  coparticipacion: a => {
    const v = MED.coparticipacion, el = G("coparticipacion"), fp = T.coparticipacion_provincias.find(r => r.codigo_indec === prov);
    let txt = LEAD.coparticipacion(v);
    if (v === "hab") {
      if (fp && fp.anio === CPA.anio && fp.territorio !== CPA.top_hab[0] && fp.territorio !== CPA.bajo_hab[0])
        txt += L.copaProvHab(fp);
      $t("coparticipacion").textContent = txt;
      return barrasH(el, {anim: a, data: T.coparticipacion_provincias.filter(r => r.anio === CPA.anio), k: "por_habitante", vf: L.millonesM, af: L.ejeM,
        ref: CPA.pais_hab, refLab: L.pais(L.millonesM(CPA.pais_hab)), tip: L.copaTipHab});
    }
    if (fp && fp.territorio !== CPA.top_pct[0] && fp.territorio !== CPA.bajo_pct[0])
      txt += L.copaProvPct(fp);
    $t("coparticipacion").textContent = txt;
    barrasH(el, {anim: a, data: T.coparticipacion_provincias.map(r => CPA.atrasadas[r.territorio] ? {...r, territorio: L.conAnio(r.territorio, CPA.atrasadas[r.territorio])} : r),
      k: "pct_ingresos", vf: pct, af: v => n0(v) + "%", ref: CPA.pct_pais, refLab: L.pais(pct(CPA.pct_pais)), tip: L.copaTipPct});
  },
  // la deuda de cada provincia (plan de mejora, sección 10, 31 de octubre de 2026): por habitante con la línea del país, o por acreedor en
  // barras apiladas, el país arriba y las provincias por la parte en bonos. La que no informó su deuda no va en ninguna de las dos
  "deuda-provincias": conTablas("deuda-provincias", ["deuda_provincias"], a => {
    const v = MED["deuda-provincias"], el = G("deuda-provincias"), datos = T.deuda_provincias.filter(r => r.millones != null);
    const fp = datos.find(r => r.codigo_indec === prov);
    let txt = LEAD["deuda-provincias"](v);
    $("deuda-provincias-ley").hidden = v !== "acreedor";
    if (v === "acreedor") {
      const lab = Object.fromEntries(L.acreedores);
      const cl = [{k: "pct_bonos", lab: lab.pct_bonos, c: "#1F5E97"}, {k: "pct_organismos", lab: lab.pct_organismos, c: "#74ACDF", texto: "#18212B"},
        {k: "pct_nacion", lab: lab.pct_nacion, c: "#F6B40E", texto: "#18212B"},
        {k: "pct_bancos_otros", lab: lab.pct_bancos_otros, c: "#C3CAD2", texto: "#18212B"}];
      leyenda("deuda-provincias-ley", cl);
      if (fp) txt += L.dprProvAcr(fp);
      $t("deuda-provincias").textContent = txt;
      const pais = {codigo_indec: "00", territorio: L.todoElPais, ...Object.fromEntries(cl.map(k => [k.k, DPR[k.k]]))};
      return apiladasH(el, {anim: a, claves: cl, data: [pais, ...datos.sort((p, q) => q.pct_bonos - p.pct_bonos)]});
    }
    if (fp && fp.territorio !== DPR.top[0] && fp.territorio !== DPR.bajo[0])
      txt += L.dprProvHab(fp);
    $t("deuda-provincias").textContent = txt;
    barrasH(el, {anim: a, data: datos, k: "por_habitante", vf: L.milDeuda, af: ejeMil, ref: DPR.pais_hab, refLab: L.pais(L.milDeuda(DPR.pais_hab)), tip: L.dprTip});
  }),
  // cuentas del Sector Público Nacional (etapa 25): el resultado primario y el financiero como parte del PBI, o en qué se gasta
  "cuentas-nacion": a => {
    const v = MED["cuentas-nacion"], el = G("cuentas-nacion");
    $t("cuentas-nacion").textContent = LEAD["cuentas-nacion"](v);
    if (v === "gasto") return barrasH(el, {anim: a, data: T.gasto_nacion_tipo.map((r, i) => ({codigo_indec: "g" + i, territorio: L.rubro(r.tipo), corto: L.gastoCorto(r.tipo),
      pct: r.pct_gasto_primario, pbi: r.pct_pbi, millones: r.millones})), k: "pct", vf: pct,
      af: v => n0(v) + "%", l: 290, lAngosto: 150, corto: d => d.corto, tip: L.gastoTip});
    const lo = d3.min(T.cuentas_nacion, r => Math.min(r.resultado_primario_pbi, r.resultado_financiero_pbi));
    lineas(el, {anim: a, data: T.cuentas_nacion, x: "anio", y0: Math.floor(lo) - 1, ref: 0, vf: pct, yf: v => n0(v) + "%",
      series: [{k: "resultado_primario_pbi", lab: L.primario, corto: L.primarioCorto, c: NAR}, {k: "resultado_financiero_pbi", lab: L.financiero, corto: L.financieroCorto, c: FRI}]});
  },
  // recaudación de impuestos nacionales (etapa 25): cada impuesto en los últimos doce meses, o el total como parte del PBI año por año
  recaudacion: a => {
    const v = MED.recaudacion, el = G("recaudacion");
    $t("recaudacion").textContent = LEAD.recaudacion(v);
    if (v === "anio") return lineas(el, {anim: a, data: T.recaudacion_anual, x: "anio", y0: 0, vf: pct, yf: v => n0(v) + "%",
      series: [{k: "total_pbi", lab: L.recaudacion, corto: L.recaudacionCorto, c: NAR}]});
    barrasH(el, {anim: a, data: T.recaudacion_impuestos.map((r, i) => ({codigo_indec: "t" + i, territorio: L.rubro(r.impuesto), corto: L.impCorto(r.impuesto),
      pct: r.pct, millones: r.millones_12_meses})), k: "pct", vf: pct, af: v => n0(v) + "%",
      l: 290, lAngosto: 150, corto: d => d.corto, tip: L.impTip});
  },
  // deuda bruta de la Administración Central como parte del PBI (etapa 25): cada fin de año y los trimestres del año en curso
  deuda: a => {
    $t("deuda").textContent = LEAD.deuda();
    lineas(G("deuda"), {anim: a, data: T.deuda_pbi, x: "x", y0: 0, vf: pct, yf: v => n0(v) + "%",
      xl: L.deudaXl, series: [{k: "pct_pbi", lab: L.deuda, corto: L.deudaCorto, c: NAR}]});
  },
  // empleo público (etapa 25): cargos en las administraciones provinciales cada 1.000 habitantes, o la dotación de la administración nacional
  "empleo-publico": a => {
    const v = MED["empleo-publico"], el = G("empleo-publico"), fp = T.empleo_publico_provincias.find(r => r.codigo_indec === prov);
    let txt = LEAD["empleo-publico"](v);
    if (v === "nacion") {
      $t("empleo-publico").textContent = txt;
      return lineas(el, {anim: a, data: T.dotacion_nacion.map(r => ({...r, t: tPer(r.periodo)})), x: "t", y0: 0, vf: n0, yf: L.dotEje,
        xl: r => L.mesPer(r.periodo), mensual: true, series: [{k: "total", lab: L.dotTotal, c: NAR}, {k: "administracion", lab: L.dotAdm,
        corto: L.dotAdmCorto, c: css("--azul-hondo")}, {k: "empresas", lab: L.dotEmp, corto: L.dotEmpCorto, c: FRI}]});
    }
    if (fp && fp.territorio !== GBC.top[0] && fp.territorio !== GBC.bajo[0]) txt += L.empProv(fp);
    $t("empleo-publico").textContent = txt;
    barrasH(el, {anim: a, data: T.empleo_publico_provincias, k: "cada_1000", vf: n1, af: n0, ref: GBC.cada_1000, refLab: L.pais(n1(GBC.cada_1000)), tip: L.empTip});
  },
  // impuestos provinciales por habitante (etapa 25)
  "impuestos-provinciales": a => {
    const fp = T.impuestos_provinciales.find(r => r.codigo_indec === prov && r.por_habitante != null);
    let txt = LEAD["impuestos-provinciales"]();
    if (fp && fp.territorio !== GBP.top[0] && fp.territorio !== GBP.bajo[0]) txt += L.impProv(fp);
    $t("impuestos-provinciales").textContent = txt;
    barrasH(G("impuestos-provinciales"), {anim: a, data: T.impuestos_provinciales.filter(r => r.por_habitante != null), k: "por_habitante", vf: L.millonesM, af: L.ejeM,
      ref: GBP.pais, refLab: L.pais(L.millonesM(GBP.pais)), tip: L.impProvTip});
  },
});
};
