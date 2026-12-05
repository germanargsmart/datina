// La página Sector externo (externo.html) en inglés (docs/roadmap/INGLES.md, etapa 2): lo que escribe el código en sus fichas, con la
// redacción de un medio de datos en inglés y los mismos datos que el castellano (scripts/partes/externo.js y datina.js). Ninguna cifra va
// escrita a mano. 03 lo publica en sitio/en/partes/externo.js y lo pide sitio/en/externo.html después de nucleo.js y comun.js, antes de
// datina.js. Los textos fijos de las fichas y de la página van en scripts/en/textos.json, con los nombres de los países, las zonas y los
// complejos en "valores". Solo textos: los gráficos son los del castellano, que leen sus rótulos y sus cuadros de TXP.externo.
(() => {
const {per, nom, lista, mes, val, cambio, Mayus} = EN;
const low = s => s.charAt(0).toLowerCase() + s.slice(1);
// un país o una zona dentro de una oración, con su artículo ("the United States")
const P = n => EN.art(val(n));
const usd = v => `US$${n0(v)} million`;
// con signo: "−US$2,126 million" (revisión del editor del 1 de diciembre de 2026)
const usdS = v => v < 0 ? `−US$${n0(-v)} million` : usd(v);
// el saldo dicho en una oración (saldoTx en datina.js): "a surplus of US$11,320 million"
const saldoEn = v => v >= 0 ? `a surplus of ${usd(v)}` : `a deficit of ${usd(-v)}`;
const anios = n => n === 1 ? "year" : "years";
// "were unchanged" después de un sujeto en plural ("exports", "purchases")
const cambioP = v => cambio(v).replace(/^was unchanged$/, "were unchanged");
// los rubros de "¿Qué le vende y qué le compra?" y del valor por kilo (SQ_RUB y SQ_USO en datina.js), por su clave
const RUB = {pp: ["Primary products", "primary"], moa: ["Manufactures of agricultural origin", "agricultural"], moi: ["Manufactures of industrial origin", "industrial"],
  ce: ["Fuels and energy", "fuels"], bi: ["Intermediate goods", "intermediate"], pa: ["Parts and accessories", "parts"], bk: ["Capital goods", "capital"],
  bc: ["Consumer goods", "consumer"], cl: ["Fuels and lubricants", "fuels"], va: ["Passenger cars", "cars"]};
const rubro = k => RUB[k.k][0];
// un complejo exportador corto, para las barras: "Oilseed" por "Oilseed sector"
const complejo = n => Mayus(val(n).replace(/ (complex|sector)(?=,|$)/, ""));
const mesPer = p => `${mes(+p.slice(5, 7))} ${p.slice(0, 4)}`;
// los factores con que el BCRA explica la variación de las reservas (SX.reservas.factores), por su clave
const FACT = {compras: "Foreign currency purchases", organismos: "International organizations", sector_publico: "Other public sector operations",
  efectivo_minimo: "Banks' reserve requirements", otras: "Other operations"};
// las interpretaciones de las fichas que están en el núcleo (LEAD en datina.js: TX las toma de ahí y las lee también la lupa)
EN.anotar("LEAD", () => {
  const SX = R.externo, SQ = SX.socios_rubro, VK = SX.valor_kilo;
  return {
    socios: v => {
      const S = SX.socios, sp = T.comercio_socios.find(r => r.tipo === "sin_pais"), desde = `From ${per(S.desde)} through ${per(S.hasta)}`;
      const prim = k => [...S.top].sort((a, b) => b[k] - a[k]).slice(0, 3);
      if (v === "exporta") { const [a, b, c] = prim("e");
        return `${desde}, the top destination for Argentina's goods exports was ${P(a.n)}, with ${usd(a.e)}, ${pct(a.e / S.expo * 100)} of the ` +
          `total. It was followed by ${P(b.n)} (${pct(b.e / S.expo * 100)}) and ${P(c.n)} (${pct(c.e / S.expo * 100)}). Another ${usd(S.sin_pais)}, ` +
          `${pct(S.sin_pais_pct)}, was exported with no country reported, because of statistical confidentiality.`; }
      if (v === "importa") { const [a, b, c] = prim("i");
        return `${desde}, the top source of Argentina's goods imports was ${P(a.n)}, with ${usd(a.i)}, ${pct(a.i / S.impo * 100)} of the total. ` +
          `It was followed by ${P(b.n)} (${pct(b.i / S.impo * 100)}) and ${P(c.n)} (${pct(c.i / S.impo * 100)}).` +
          (sp && sp.importaciones / S.impo >= .005 ? ` No country of origin is reported for ${pct(sp.importaciones / S.impo * 100)} of imports.` : ""); }
      return `${desde}, Argentina exported ${usd(S.expo)} in goods and imported ${usd(S.impo)}. It sold more to ${S.n_sup} of its ${S.n} ` +
        `main partners than it bought from them, and the largest surplus, ${usd(S.sup[1])}, was with ${P(S.sup[0])}. No country is reported for ` +
        `${pct(S.sin_pais_pct)} of exports, so sales to each country, and the balance with it, may be higher than shown.`;
    },
    "socios-hist": v => {
      // en las importaciones, la cifra destacada ya dice la parte del país que más creció en el último año: el texto no la repite
      const H = SX.socios_hist, imp = v !== "exporta", ser = imp ? H.importa : H.exporta, p1 = ser[0];
      const clave = H.importa.reduce((m, x) => x.p1 - x.p0 > m.p1 - m.p0 ? x : m);
      const parte = (k, xs = ser) => lista(xs.map(s => `${P(s.lab)} ${pct(s[k])}`));
      const base = `Each country's share of what Argentina ${imp ? "imported" : "exported"}: in ${H.desde}, ${parte("p0")}. ` +
        `In ${H.anio}, ${imp ? parte("p1", ser.filter(s => s !== clave)) : parte("p1")}. `;
      const alto = `From ${H.desde} through ${H.anio}, the highest share for ${P(p1.lab)} was ${pct(p1.max[1])}, in ${p1.max[0]}.`;
      if (imp) return base + (H.imp_pasa.length ? `${Mayus(P(H.imp_1[1]))} sold more to Argentina than ${P(H.imp_1[0])} did in ` +
        `${lista(H.imp_pasa.map(String))}.` : alto);
      return base + alto + ` Since ${H.sin_pais_desde}, part of exports has no reported country, because of statistical confidentiality: ` +
        `${pct(H.sin_pais)} in ${H.anio}, compared with ${pct(H.sin_pais_antes)} in ${H.sin_pais_desde - 1}.`;
    },
    // sin cifra destacada: muestra cómo se reparte el total con cada país. filas: los dos países elegidos y todo el mundo
    "socios-que": (v, [A, B, M]) => {
      const vende = v === "vende", p = vende ? "e_" : "i_", K = vende ? SQ_RUB : SQ_USO, tot = d => vende ? d.exportaciones : d.importaciones,
        kilo = d => vende ? d.kilo_expo : d.kilo_impo, a = vende ? "to" : "from";
      const mayor = d => K.reduce((m, k) => (d[p + k.k] || 0) > (d[p + m.k] || 0) ? k : m);
      const parte = d => `${rubro(mayor(d))} made up ${pct(d[p + mayor(d).k])} of what Argentina ${vende ? "sold to" : "bought from"} ${P(d.pais)}. `;
      const kg = (d, n) => `${kilo(d) == null ? "not available" : `US$${n2(kilo(d))}`} for ${n}`;
      const dos = A.codigo !== B.codigo;
      return `In ${SQ.anio}, Argentina ${vende ? "sold" : "bought"} ${usd(tot(A))} worth of goods ${a} ${P(A.pais)}` +
        (dos ? ` and ${usd(tot(B))} ${a} ${P(B.pais)}. ` : ". ") + parte(A) + (dos ? parte(B) : "") +
        `Average value per kilogram ${vende ? "sold" : "bought"}: ${kg(A, P(A.pais))}` + (dos ? `, ${kg(B, P(B.pais))}` : "") +
        ` and ${kg(M, "all countries")}.` +
        (vende ? ` Another ${usd(SQ.sin_e)}, ${pct(SQ.sin_e_pct)} of exports, has no reported country or category because of statistical ` +
          `confidentiality, so the shares by country could be different.` : "");
    },
    // la cifra destacada dice cuánto vale el kilo exportado: el texto compara con el importado y explica por qué no es un precio
    "valor-kilo": v => {
      if (v === "anual") return `An imported kilogram was worth US$${n2(VK.impo)} in ${VK.anio}, ${n1(VK.veces)} times as much as an exported ` +
        `kilogram. That does not mean the same product is sold cheap and bought dear: ${pct(VK.pct_kg)} of the kilograms exported were primary ` +
        `products and agricultural manufactures, which are heavy and worth little per kilogram. The “By category” view compares each type of good.`;
      const u = T.comercio_valor_kilo.at(-1), punta = (K, p) => { const f = K.map(k => ({lab: low(rubro(k)), v: u[p + k.k]})).filter(d => d.v != null)
        .sort((a, b) => b.v - a.v); return [f[0], f.at(-1)]; };
      const [ea, eb] = punta(SQ_RUB, "expo_"), [ia, ib] = punta(SQ_USO, "impo_");
      return `In ${VK.anio}, among exports, ${ea.lab} had the highest value per kilogram (US$${n2(ea.v)}) and ${eb.lab} the lowest ` +
        `(US$${n2(eb.v)}). Among imports, the highest was ${ia.lab} (US$${n2(ia.v)}) and the lowest ${ib.lab} (US$${n2(ib.v)}). Each category ` +
        `groups very different products, so none of these is the price of a single product.`;
    },
  };
});
// las interpretaciones que están en TX del núcleo
EN.anotar("TX", () => {
  const SX = R.externo, RB = SX.rubros, B = SX.balanza, I = SX.importaciones, O = SX.origen, C = SX.cuenta_corriente;
  const NOM = {primarios: "primary products", manufacturas_agro: "manufactures of agricultural origin",
    manufacturas_industriales: "manufactures of industrial origin", combustibles_energia: "fuels and energy"};
  return {
    "exporta-rubros": `Manufactures of agricultural origin, the agribusiness category, made up ${pct(RB.pct.moa)} of exports in ${RB.anio}, ` +
      `manufactures of industrial origin ${pct(RB.pct.moi)}, primary products ${pct(RB.pct.primarios)} and fuels and energy ` +
      `${pct(RB.pct.combustibles)}` +
      (RB.max_anio !== RB.anio ? `. From ${RB.desde} through ${RB.anio}, exports were highest in ${RB.max_anio}, at ${usd(RB.max)}.`
        : `, the year with the highest exports from ${RB.desde} through ${RB.anio}.`) +
      (RB.ytd_var != null ? ` From January through ${mes(RB.ytd_mes)} ${RB.ytd_anio}, exports totaled ${usd(RB.ytd)}, ${pct(Math.abs(RB.ytd_var))} ` +
        `${RB.ytd_var >= 0 ? "more" : "less"} than in the same months a year earlier.` : ""),
    complejos: (() => { const K = SX.complejos, el = n => "the " + low(val(n));
      return `The sectors and complexes that exported the most in ${per(K.periodo)} were ${lista(K.top.slice(0, 4).map(x => `${el(x.n)} (${pct(x.pct)})`))}. Among the ` +
        `sectors and complexes that sold more than US$500 million, the one that grew the most from the same period a year earlier was ` +
        `${el(K.crece.n)}: ${conSigno(K.crece.var)}.`; })(),
    exprov: (() => { const PV = SX.provincias, orden = Object.entries(PV.principal).sort((a, b) => b[1] - a[1]);
      return `In ${PV.anio}, the category that weighed most in each jurisdiction's exports was ` +
        `${lista(orden.map(([k, n], i) => `${NOM[k]} in ${n}${i === 0 ? (n === 1 ? " jurisdiction" : " jurisdictions") : ""}`))}.`; })(),
    balanza: (() => { const d = B.deficit_anios;
      return `In ${B.anio}, Argentina exported ${usd(B.expo)} in goods and imported ${usd(B.impo)}: the balance was ${saldoEn(B.saldo)}. ` +
        (d.length ? `From ${B.desde} through ${B.anio}, imports exceeded exports in ${d.length} ${anios(d.length)}, most recently in ` +
          `${d[d.length - 1]}. ` : "") +
        `From ${B.desde} through ${B.anio}, the largest surplus was ${usd(B.saldo_max)}, in ${B.saldo_max_anio}.` +
        (B.ytd_anio > B.anio ? ` From January through ${mes(B.ytd_mes)} ${B.ytd_anio}, months the chart does not show yet because the year is ` +
          `incomplete, exports ${cambioP(B.ytd_expo_var)} and imports ${cambioP(B.ytd_impo_var)} from the same months a year earlier.` : ""); })(),
    importaciones: (() => { const p = I.pct;
      return `In ${I.anio}, intermediate goods (inputs that are processed in Argentina) made up ${pct(p.intermedios)} of imports, parts and ` +
        `accessories ${pct(p.piezas)} and capital goods, such as machinery and equipment, ${pct(p.capital)}. Consumer goods made up ` +
        `${pct(p.consumo)} and cars ${pct(p.vehiculos)}. Compared with the previous year, purchases of consumer goods ${cambioP(I.consumo_var)} ` +
        `and purchases of cars ${cambioP(I.vehiculos_var)}. From ${I.desde} through ${I.anio}, fuel purchases were highest in ` +
        `${I.comb_max_anio}, at ${usd(I.comb_max)}. In ${I.anio}, they made up ${pct(p.combustibles)} of the total.`; })(),
    origen: (() => { const t = O.top, x = t.filter(o => o.var != null);
      const sube = [...x].sort((a, b) => b.var - a.var)[0], baja = [...x].sort((a, b) => a.var - b.var)[0];
      const s = sube && sube.var > 0 ? `${P(sube.n)} (${conSigno(sube.var)})` : "", b = baja && baja.var < 0 ? `${P(baja.n)} (${conSigno(baja.var)})` : "";
      return `After ${P(t[0].n)} came ${P(t[1].n)} (${pct(t[1].pct)}) and ${P(t[2].n)} (${pct(t[2].pct)}). In all, imports came to ` +
        `${usd(O.total)}, ${pct(Math.abs(O.var))} ${O.var >= 0 ? "more" : "less"} than in the same months a year earlier.` +
        (s || b ? ` Among the top five sources, purchases ${s ? "grew" : "fell"} the most from ${s || b}` + (s && b ? ` and fell the most from ${b}` : "") +
          "." : ""); })(),
    "cuenta-corriente": (() => { const s = C.superavit_anios;
      return `In ${C.anio}, goods showed ${saldoEn(C.bienes)}, services ${saldoEn(C.servicios)}, primary income (interest, profits and ` +
        `dividends) ${saldoEn(C.primario)} and transfers ${saldoEn(C.secundario)}. The goods balance does not match the one in the first chart ` +
        `because the balance of payments records and values goods differently. ` +
        (s.length ? `From ${C.desde} through ${C.anio}, the current account had a surplus in ${s.length} ${anios(s.length)}: ${lista(s.map(String))}.`
          : `From ${C.desde} through ${C.anio}, the current account did not have a surplus in any year.`) +
        (C.trim ? ` In ${per(trimTx(C.trim))}, the latest quarter published, the current account showed ${saldoEn(C.trim_total)}.` : ""); })(),
  };
});
// lo de la parte de esta página (scripts/partes/externo.js), después de correrla: sus notas y los textos de sus gráficos
EN.anotar("externo", () => {
  const SX = R.externo, SQ = SX.socios_rubro, VK = SX.valor_kilo, V = SX.reservas, NT = SX.reservas_netas, SH = SX.socios_hist;
  const fecha = f => per(fLarga(f));
  EN.notas({
    "exporta-rubros-nota": `Free on board (FOB) values, the goods delivered at the port or the border, without freight or insurance, in dollars ` +
      `of each year: they are not adjusted for US inflation. Primary products: grains, seeds, minerals, fruit and fish that have not been processed. ` +
      `Agribusiness: manufactures of agricultural origin, such as meal, oils, meat, dairy products and wine. Industry: manufactures of industrial ` +
      `origin, such as vehicles, chemicals, metals and gold. Energy: oil, gas and fuels. The current year, which is incomplete, is not in the chart.`,
    "complejos-nota": `An export complex groups the products of a single supply chain, from the raw material to the manufactured goods: the ` +
      `soybean complex adds up beans, meal, oil and biodiesel. Sectors group several complexes, and the tooltip on each bar shows how much each ` +
      `one contributed. Provisional data, in FOB dollars (without freight or insurance).`,
    "destinos-nota": `Goods exports by country of destination. Regions that group several countries (the rest of Mercosur, the rest of Latin ` +
      `America excluding Mexico, the rest of Southeast Asia) do not include the countries shown on their own. When a province's figure would ` +
      `make it possible to identify a company, INDEC (National Institute of Statistics and Censuses) withholds it because of statistical ` +
      `confidentiality, and it appears as “no detail.” Provisional data. If you choose a province under “Your province,” the chart shows its ` +
      `destinations.`,
    "exprov-nota": `INDEC's provincial origin of exports: each sale is assigned to the province where the good was produced or last processed, ` +
      `not to the province of the port it left from. Part of exports has no province (the continental shelf, abroad or undetermined), so the ` +
      `provinces do not add up to the national total. The latest year is provisional.`,
    "balanza-nota": `Exports at free on board (FOB) values, the goods delivered at the port or the border, and imports at cost, insurance and ` +
      `freight (CIF) values, in dollars of each year, not adjusted for US inflation. The balance is the difference between the two. Goods ` +
      `only: services, such as tourism, and interest and profits are in the current account, further down. The current year, which is ` +
      `incomplete, is not in the chart.`,
    "importaciones-nota": `CIF values (including freight and insurance), in dollars of each year. This is INDEC's classification by economic ` +
      `use: intermediate goods are inputs such as chemicals, plastics, metals or minerals, parts and accessories are parts for machinery and ` +
      `vehicles, capital goods are machinery, equipment and trucks, and passenger vehicles are cars. The current year, which is incomplete, ` +
      `is not in the chart.`,
    "origen-nota": `Goods imports by country of origin, in CIF dollars, from January through the latest month published and compared with the ` +
      `same months a year earlier. Regions that group several countries (the rest of the European Union, the rest of Latin America excluding ` +
      `Mexico, the rest of Southeast Asia) do not include the countries shown on their own. Mexico and Canada are the United States' partners ` +
      `in the North American trade agreement. Sources below 0.05% are not shown. Provisional data.`,
    "socios-nota": `Exports at free on board (FOB) values, the goods delivered at the port or the border, and imports at CIF values ` +
      `(including freight and insurance), in dollars, added up over the latest 12 months published. The balance is the difference between the ` +
      `two. These are the ${SX.socios.n} countries with the most trade, adding exports and imports: the downloadable table has all ` +
      `${SX.socios.n_paises}. Since ${SH.sin_pais_desde}, INDEC (National Institute of Statistics and Censuses) has published part of ` +
      `exports as confidential, with no category or country, so that what a company sells cannot be inferred: it is under “No country ` +
      `reported.” A deficit with one country is neither good nor bad in itself: a country buys from some and sells to others, and what matters ` +
      `for the external accounts is the balance with all of them.`,
    "socios-hist-nota": `Each country's share of the total for each year, using INDEC's dollar values: FOB for exports and CIF for imports. In ` +
      `each view, the ${SH.importa.length} countries with the largest shares in ${SH.anio} are shown, and the downloadable table has all of them. Trade ` +
      `with no reported country counts in the total: in exports since ${SH.sin_pais_desde}, mostly because of statistical confidentiality. ` +
      `That is why each country's share in those years may be lower than the real one. The series begins in ${SH.desde}: in earlier years, ` +
      `which INDEC also publishes, a large part of trade has no country and Germany does not appear. The current year, which is incomplete, ` +
      `is not in the chart.`,
    "cuenta-corriente-nota": `INDEC's balance of payments, using the methodology of the sixth edition of the IMF's Balance of Payments Manual ` +
      `(BPM6). The current account adds the balance of goods (valued FOB and recorded when ownership changes, which is why it differs from the merchandise trade figures above), ` +
      `services (travel, freight, insurance and professional and IT services), primary income (interest, profits and dividends paid to and ` +
      `received from abroad, and wages) and secondary income (transfers, such as remittances). When the current account has a deficit, the ` +
      `difference is covered with debt, foreign investment or reserves: those flows are in the financial account of the balance of payments, ` +
      `which this chart does not show. The chart leaves out secondary income, which is small, but the total includes it. The current year, which ` +
      `is incomplete, is not in the chart.`,
    "reservas-bcra": (() => { const f = V.factores, suma = f.reduce((a, x) => a + x.v, 0);
      const TXF = {compras: "foreign currency purchases", organismos: "operations with international organizations",
        sector_publico: "other public sector operations", efectivo_minimo: "banks' reserve requirements", otras: "other operations"};
      const mas = [...f].sort((a, b) => b.v - a.v)[0], menos = [...f].sort((a, b) => a.v - b.v)[0], m = v => `${v > 0 ? "+" : "−"}US$${n0(Math.abs(v))} million`;
      const partes = [mas.v > 0 ? `the largest increase came from ${TXF[mas.k] || low(FACT[mas.k] || val(mas.lab))} (${m(mas.v)})` : "",
        menos.v < 0 ? `the largest decrease, from ${TXF[menos.k] || low(FACT[menos.k] || val(menos.lab))} (${m(menos.v)})` : ""].filter(Boolean);
      return `A year earlier, gross reserves were ${usd(V.hace_un_anio)}. The series high, using daily data, was ${usd(V.max)}, in ` +
        `${mes(+V.max_fecha.slice(0, 2))} ${V.max_fecha.slice(3)}. So far in ${V.anio}, gross reserves ${suma >= 0 ? "rose" : "fell"} ` +
        `${usd(Math.abs(suma))}` + (partes.length ? `: ${partes.join(" and ")}.` : "."); })(),
    "reservas-netas-nota": `Net reserves are, by Datina's definition, gross reserves minus everything the Central Bank (BCRA) has to pay or ` +
      `return in foreign currency within a year, according to its international reserves and liquidity report, published every month in the ` +
      `IMF format: the dollars banks keep at the Central Bank to back dollar deposits, Treasury deposits, other debts due within a year, the ` +
      `forward leg of the currency swap with the People's Bank of China (the yuan count in gross reserves, but must be returned) and ` +
      `repurchase agreements (repos) with foreign banks. There is no official figure for net reserves: other estimates do not subtract Treasury deposits, or also subtract ` +
      `loans from international organizations, and give other numbers. Until 2021, the report records the swap with China together with the ` +
      `repos. The gross reserves in the report match those in the Central Bank's API. Gold is valued at market prices, and special drawing ` +
      `rights (SDRs) are the IMF's currency.` +
      (NT && NT.n_sin_netas ? ` In ${NT.n_sin_netas} ${NT.n_sin_netas === 1 ? "month" : "months"} there are no net reserves because the report was not published or could not be ` +
        `read in full (mostly in 2007): the chart has no data there, and the low and the high are those of the months with data.` : ""),
    "reservas-bcra-nota": `The Central Bank's gross international reserves: gold, foreign currency, investments and other assets abroad. They ` +
      `include some assets with a debt on the other side, such as the dollar deposits banks keep at the Central Bank or currency swaps with ` +
      `other central banks, so not all of them can be used freely: the net reserves tab breaks them down and subtracts those debts. Each point ` +
      `is the last day with data in each month, since ${V.desde}, from the Central Bank's monthly series. “Months of imports” divides reserves ` +
      `by the monthly average of imports over the previous 12 months (INDEC): a traditional benchmark is that they cover at least three ` +
      `months. “What moved them” shows the factors the Central Bank uses to explain the change in reserves so far this year, through ` +
      `${fecha(V.factores_hasta)}: purchases and sales of foreign currency, loans from and payments to international organizations such as the ` +
      `IMF, other Treasury operations, changes in the reserve requirements banks keep at the Central Bank and other operations, including changes ` +
      `in the price of gold and of currencies. The table has those factors by year since ${V.factores_desde}.`,
    "riesgo-pais": (() => { const R = SX.riesgo_pais;
      return `On ${fecha(R.fecha)}, Argentina's country risk was ${n0(R.valor)} basis points: the country's dollar-denominated government bonds yielded ${n1(R.valor / 100)} percentage points more ` +
        `than US Treasury bonds. A year earlier, on ${fecha(R.fecha_hace_un_anio)}, it was ${n0(R.hace_un_anio)} basis points. The highest value in the series was ` +
        `${n0(R.max)} basis points, on ${fecha(R.max_fecha)}.`; })(),
    "riesgo-pais-nota": `Country risk is the spread of the EMBIG index calculated by JP Morgan: the difference, in basis points (100 basis points equal one percentage point), ` +
      `between the yield on Argentina's sovereign bonds issued in dollars and on US Treasury bonds. It does not measure debt or the ability to pay: it reflects how the market ` +
      `values those bonds. The index belongs to JP Morgan and there is no open official series, which is why the chart and the table show each month's average rather than each day. ` +
      `Through ${fecha(SX.riesgo_pais.bcrp_hasta)} it comes from the series of the Central Reserve Bank of Peru, which republishes it, and after that from ArgentinaDatos, an open API` +
      (SX.riesgo_pais.empalme === "bcrp_solo" ? `. Because the two series differed too much over the latest days they share, only the Central Reserve Bank of Peru series is shown, which ends on that date.`
        : `. Over the latest 60 business days the two series share, the ArgentinaDatos series differs from the Central Reserve Bank of Peru series by an average of ` +
          `${n1(SX.riesgo_pais.dif_empalme)} basis points. When the Central Reserve Bank of Peru updates its series, the latest months may change by a few basis points.`) +
      ` The current month is a partial average.`,
    "socios-que-nota": `FOB value of exports and CIF value of imports, in dollars, from INDEC (National Institute of Statistics and Censuses). ` +
      `You can choose among the ${SQ.n} countries with at least US$${n0(SQ.min)} million in trade in ${SQ.anio}. Since ${SH.sin_pais_desde}, ` +
      `INDEC has published part of exports as confidential, with no country or category. In the row for the whole world they are “No ` +
      `category reported,” and they are not in any country's row. That is why these percentages differ from those in “What does Argentina ` +
      `export?”, where INDEC distributes the confidential exports among the categories. The value per kilogram is the total in dollars divided ` +
      `by net weight, in dollars of each year: it mixes very different products and is not a price.`,
    "valor-kilo-nota": `FOB value of exports and CIF value of imports, in dollars of each year, not adjusted for inflation, divided by net ` +
      `weight, from INDEC. CIF includes freight and insurance to Argentina, and FOB does not. ` +
      `It counts only what has a reported weight: ${pct(VK.impo_sin_peso)} of imports in ${VK.anio} are left out. Confidential exports are in ` +
      `the total, and not in any category. The averages change with what is sold and bought each year: an increase does not mean the same ` +
      `product is worth more.`,
  });
  EN.textos("externo", {
    pais: n => val(n),
    complejo,
    todoElPais: "Argentina",
    mesPer,
    mUsd: v => n0(v) + "M",
    ejeMil: v => n0(v),
    ejeSocios: x => x ? n0(x) : "0",
    unidad: "million dollars",
    rubro,
    rubroCorto: k => RUB[k.k][1],
    sinRubro: "No category reported", resto: "Other",
    sqTip: (d, vende) => `<br>${usd(vende ? d.exportaciones : d.importaciones)}`,
    exportado: "Exported", importado: "Imported",
    vkExpo: k => ({lab: `Exported: ${low(rubro(k))}`, corto: `Exp., ${RUB[k.k][1]}`}),
    vkImpo: k => ({lab: `Imported: ${low(rubro(k))}`, corto: `Imp., ${RUB[k.k][1]}`}),
    vkTip: d => `<b>${d.territorio}</b><br>US$${n2(d.v)} per kilogram in ${VK.anio}`,
    rubEx: {moa: "Agro-industry", moi: "Industry", primarios: "Primary products", combustibles: "Energy"},
    rubProv: {manufacturas_agro: "Agro-industry", manufacturas_industriales: "Industry", primarios: "Primary products", combustibles_energia: "Energy"},
    rubIm: {intermedios: "Intermediate goods", piezas: "Parts", capital: "Capital goods", consumo: "Consumer goods", vehiculos: "Cars",
      combustibles: "Fuels", resto: "Other"},
    complejoTip: (d, partes) => `<b>${val(d.complejo)}</b><br>${usd(d.millones_usd)}` + (d.variacion != null ? `, ${conSigno(d.variacion)} ` +
      `from a year earlier` : "") + partes.map(p => `<br>${val(p.complejo)}: ${n0(p.millones_usd)}`).join(""),
    destinosTexto: (c, D, nombres, res) => c === "00"
      ? `Not counting regions that group several countries, the top destinations in ${per(D.periodo)} were ` +
        `${lista(nombres.slice(0, 3).map(r => `${P(r.destino_nombre)} (${pct(r.pct)})`))}. ` +
        (() => { const x = D.top.filter(t => t.var != null).sort((p, q) => q.var - p.var)[0]; return x ? `Among the top six destinations, ` +
          `exports to ${P(x.n)} grew the most from the same period a year earlier: ${conSigno(x.var)}.` : ""; })()
      : `In ${per(D.periodo)}, the top destination for exports from ${nom(NOMBRES[c])} was ${P(nombres[0].destino_nombre)}, with ` +
        `${pct(nombres[0].pct)} of its exports` +
        (nombres.length > 2 ? `, followed by ${P(nombres[1].destino_nombre)} (${pct(nombres[1].pct)}) and ${P(nombres[2].destino_nombre)} ` +
          `(${pct(nombres[2].pct)})` : "") + "." +
        (res && res.pct >= 1 ? ` No destination is published for ${pct(res.pct)} of its exports, because of statistical confidentiality.` : ""),
    destinoTip: d => `<b>${val(d.destino_nombre)}</b><br>${usd(d.millones_usd)}, ${pct(d.pct)} of the total` +
      (d.millones_usd_anterior > 0 ? `<br>${conSigno((d.millones_usd / d.millones_usd_anterior - 1) * 100)} from the same period a year earlier` : ""),
    exprovTip: (d, cl) => `<b>${d.territorio}</b><br>${usd(d.millones_usd)}` + cl.map(x => `<br>${x.lab}: ${n0(d[x.k])}`).join(""),
    exportaciones: "Exports", importaciones: "Imports", saldo: "Balance",
    origenTip: d => `<b>${val(d.origen_nombre)}</b><br>${usd(d.millones_usd)}, ${pct(d.pct)} of the total` +
      (d.millones_usd_anterior > 0 ? `<br>${conSigno(d.variacion)} from the same months a year earlier` : ""),
    sinPais: "No country reported", sinPaisCorto: "No country",
    sociosTip: d => `<b>${d.territorio}</b><br>Exports: ${usd(d.e)}<br>Imports: ${usd(d.i)}` +
      (d.sinPais ? "<br>No country reported, because of statistical confidentiality" : `<br>Balance: ${saldoEn(d.s)}`),
    cuentaCorriente: "Current account", cuentaCorrienteCorto: "Total balance", bienes: "Goods", servicios: "Services", primario: "Primary income",
    primarioCorto: "Income",
    netasLab: {brutas: "Gross reserves", bancos: "Banks' dollars at the Central Bank", tesoro: "Treasury deposits", otras: "Other debts due within a year",
      depositos: "Deposits and other debts due within a year", china: "Currency swap with China", pases: "Repos with foreign banks",
      netas: "Net reserves"},
    netasCorto: {bancos: "Banks' dollars", tesoro: "Treasury", otras: "Other debts", depositos: "Deposits and debts", china: "Swap with China",
      pases: "Repos"},
    netasCascada: (N, m) => `Of the ${usd(N.brutas)} in gross reserves in ${m}, the Central Bank (BCRA) had to pay or return ` +
      `${usd(N.depositos_y_deudas)} within a year in dollar deposits and other debts` +
      (N.depositos_bancos != null ? ` (US$${n0(N.depositos_bancos)} million owed to banks${N.depositos_tesoro != null ? ` and ` +
        `US$${n0(N.depositos_tesoro)} million to the Treasury` : ""})` : "") +
      `, ${usd(N.canje_china)} for the currency swap with China and ${usd(N.pases_y_otros)} in repos with foreign banks. That leaves ` +
      `${usdS(N.netas)}.`,
    netasTip: (d, m) => `<b>${d.territorio}</b><br>${d.v < 0 ? "−" : ""}US$${n0(Math.abs(d.v))} million, ${m}`,
    netasComposicion: (N, m) => `In ${m}, of the ${usd(N.brutas)} in gross reserves, US$${n0(N.divisas)} million was foreign currency and ` +
      `securities (including the yuan from the swap with China), US$${n0(N.oro)} million was gold${N.oro_onzas ? ` (${n2(N.oro_onzas)} million ` +
      `troy ounces)` : ""} and US$${n0(N.deg)} million was IMF special drawing rights (SDRs).`,
    divisas: "Foreign currency and securities", oro: "Gold", deg: "SDRs", otros: "Other",
    netasSerie: (N, m) => `At the end of ${m}, the latest month in the report, the Central Bank's gross reserves were ${usd(N.brutas)} and its ` +
      `net reserves ${usdS(N.netas)}, ${pct(N.pct_netas)} of gross reserves. ` +
      (N.hace_un_anio != null ? `A year earlier, net reserves were ${usdS(N.hace_un_anio)}. ` : "") +
      (N.ult_negativa ? `They were last negative in ${mesPer(N.ult_negativa)}. ` : "") +
      `${N.n_sin_netas ? "In the months with data from" : "From"} ${mesPer(N.desde)} through ${m}, the lowest value was ${usdS(N.min.v)}, in ` +
      `${mesPer(N.min.mes)}, and the highest, ${usdS(N.max.v)}, in ${mesPer(N.max.mes)}.`,
    brutas: "Gross", netas: "Net",
    mesesTexto: MI => `Based on imports over the previous 12 months, gross reserves in ${mesPer(MI.mes)} were equivalent to ${n1(MI.v)} ` +
      `months of imports, compared with ${n1(MI.hace_un_anio)} a year earlier. From ${mesPer(MI.desde)} through ${mesPer(MI.mes)}, the high ` +
      `was ${n1(MI.max)} months, in ${mesPer(MI.max_mes)}, and the low ${n1(MI.min)}, in ${mesPer(MI.min_mes)}.`,
    riesgoPais: "Country risk", puntosBasicos: v => n0(v) + " basis points", tresMeses: "3 months", meses: v => n1(v) + " months", mesesImp: "Months of imports", reservas: "Reserves",
    factor: f => FACT[f.k] || val(f.lab),
    factorCorto: {sector_publico: "Other public sector", efectivo_minimo: "Reserve requirements", organismos: "IMF and other organizations"},
    factorTip: (d, V) => `<b>${d.territorio}</b><br>${d.v > 0 ? "+" : d.v < 0 ? "−" : ""}US$${n0(Math.abs(d.v))} million so far in ${V.anio}, through ` +
      `${fecha(V.factores_hasta)}`,
  });
});
})();
