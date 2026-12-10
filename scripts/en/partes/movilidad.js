// La página Movilidad en inglés (docs/roadmap/INGLES.md, etapa 2): lo que escribe el código en sus fichas, con la redacción de un medio de
// datos en inglés y los mismos datos que el castellano (scripts/partes/movilidad.js y datina.js). Ninguna cifra va escrita a mano. 03 lo
// publica en sitio/en/partes/movilidad.js y lo pide sitio/en/movilidad.html después de nucleo.js y comun.js, antes de datina.js. Los textos
// fijos de las fichas y de la página van en scripts/en/textos.json. Solo textos: los gráficos son los del castellano, que leen sus rótulos
// de TXP.movilidad.
(() => {
const {per, nom, mes, lista} = EN;
// "enero y noviembre de 2026" (lo que va del año de los patentamientos): "January and November 2026"
const MESES_ES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const entre = s => { const m = String(s).match(/^(\S+) y (\S+) de (\d{4})$/);
  if (!m || !MESES_ES.includes(m[1]) || !MESES_ES.includes(m[2])) throw new Error(`datina, inglés: "${s}" no es "mes y mes de año" (movilidad)`);
  return `${mes(MESES_ES.indexOf(m[1]) + 1)} through ${mes(MESES_ES.indexOf(m[2]) + 1)} ${m[3]}`; };
// "03/12/2026", el último día de la SUBE: "December 3, 2026"
const dia = s => { const [d, m, a] = String(s).split("/"); return `${mes(+m)} ${+d}, ${a}`; };
const masMenos = v => v < 0 ? "fewer" : "more";
// la provincia de un dato que se deja afuera, con su motivo ("distorsiones" de textos.json, como notaDist)
// (con la tabla de las provincias: TX se evalúa antes de que datina.js defina NOMBRES)
const codigo = t => T.empleo_provincias.find(d => d.territorio === t)?.codigo_indec;
const sinContar = (clave, terrs) => terrs.length ? `, not counting ${lista(terrs.map(nom))}: ${terrs.map(t => EN.f.notaDist(clave, codigo(t))).join(". ")}` : "";
// las interpretaciones que están en TX del núcleo
EN.anotar("TX", () => {
  const su = R.sube, au = R.autos;
  return {
    // la cifra destacada ya dice las tarjetas del último mes: el texto empieza por cómo cambió en un año
    sube: (su.var_anual == null ? "" : `On a typical weekday in ${per(su.mes)}, ${pct(Math.abs(su.var_anual))} ${masMenos(su.var_anual)} ` +
      `distinct SUBE cards were used than in ${per(su.mes_prev)}. `) +
      `In the first weekdays of March 2020, before the COVID-19 lockdown, ${n2(su.pre_millones)} million cards were used each weekday` +
      (su.vs_pre == null ? ". " : `. In ${per(su.mes)}, ${pct(Math.abs(su.vs_pre))} ${masMenos(su.vs_pre)} were used. `) +
      `SUBE, the Single Electronic Ticket System, works in the Buenos Aires metropolitan area and in dozens of cities across the country, ` +
      `but not in those that have their own payment system.`,
    // la cifra destacada ya dice las motos y los autos del último año: el texto empieza por lo que va del año
    patentes: `From ${entre(au.ytd)}, registries across the country recorded ${pct(Math.abs(au.ytd_var))} ${masMenos(au.ytd_var)} new ` +
      `cars than in the same months a year earlier. The series high for cars was in ${au.max_anio}, with ${n0(au.max)}, and the low in ` +
      `${au.min_anio}, with ${n0(au.min)}. The car series counts all motor vehicles, including pickups and trucks.` +
      (au.moto_excluidos.length ? ` The ${au.anio} motorcycle total leaves out the figure for ${lista(au.moto_excluidos.map(nom))}, which the ` +
        `next chart flags as a probable error in the source.` : ""),
    // la cifra destacada ya dice los autos cada 1.000 habitantes del país: el texto empieza por los extremos
    "patentes-prov": `In ${au.anio}, ${nom(au.top)} had the most new cars registered per 1,000 residents (${n1(au.top_v)}) and ` +
      `${nom(au.low)} the fewest (${n1(au.low_v)}). Each registration counts in the province of the registry office, which is not always ` +
      `where the vehicle is used. For motorcycles, the highest figure was in ${nom(au.moto_top)} ` +
      `(${n1(au.moto_top_v)})${sinContar("patentamientos_provincias.motos_1000", au.moto_excluidos)}. The national average for motorcycles ` +
      `was ${n1(au.motos_pais_1000)} per 1,000 residents${au.moto_excluidos.length ? `, also without ${au.moto_excluidos.length > 1 ? "those figures" : "that figure"}` : ""}.`,
  };
});
// la interpretación de los combustibles, que está en LEAD del núcleo: por provincia, mes a mes o año por año
EN.anotar("LEAD", () => {
  const CB = R.combustibles;
  return {
    combustibles: (p, v) => {
      const nombre = p === "gasoil" ? "diesel" : "regular gasoline", alto = CB[p + "_alto"], bajo = CB[p + "_bajo"];
      if (v === "anio") {
        // el último año contra el más caro y el más barato, sin nombrar dos veces el mismo año
        const a = CB.anual_ult, ini = CB.anual_ini, maxA = CB[p + "_anual_max_anio"], minA = CB[p + "_anual_min_anio"], ps = x => `${n0(x)} pesos`;
        const ext = [maxA !== a ? `the most expensive year was ${maxA}, at ${ps(CB[p + "_anual_max"])} a liter` : "",
          minA !== a ? `the cheapest was ${minA}, at ${ps(CB[p + "_anual_min"])}` : ""].filter(Boolean);
        return `In ${a}, a liter of ${nombre} cost an average of ${ps(CB[p + "_anual"])} at the pump (the average of each month's median)` +
          (a === maxA ? `, the highest price since ${ini}, adjusted for inflation` : a === minA ? `, the lowest price since ${ini}, adjusted for inflation` : "") + "." +
          (ext.length ? ` In ${a} pesos, ${ext.join(", and ")}.` : "") +
          (ini !== maxA && ini !== minA ? ` In ${ini}, the first full year of the series, it cost ${ps(CB[p + "_anual_real_ini"])}.` : "");
      }
      // el máximo en pesos del último mes se nombra una sola vez: puede ser el primer mes, el último u otro
      const mx = CB[p + "_max_real_mes"];
      // la cifra destacada ya dice el precio de la nafta en el último mes: la vista mes a mes empieza por cuánto cambió desde el primer mes
      if (v === "mes") return `In ${per(CB.mes)} pesos, the median pump price of ${nombre} ${EN.cambio((CB[p] / CB[p + "_ini_real"] - 1) * 100)} ` +
        `from ${per(CB.ini)}, when it cost ${n0(CB[p + "_ini_real"])} pesos a liter${mx === CB.ini ? ", the highest price in the series" : ""}.` +
        (mx === CB.mes ? ` The ${per(CB.mes)} price is the highest in the series.` : mx !== CB.ini ? ` The highest was in ${per(mx)}, at ${n0(CB[p + "_max_real"])} pesos.` : "");
      // y la vista por provincia, por la variación en un año (la mediana del país se dice solo para el gasoil, que no tiene cifra destacada)
      return `In ${per(CB.mes)}, the median pump price of ${nombre} was ${pct(Math.abs(CB[p + "_var"]))} ${CB[p + "_var"] >= 0 ? "higher" : "lower"} ` +
        `than in ${per(CB.mes_antes)}. Adjusted for inflation, it ${CB[p + "_var_real"] >= 0 ? "rose" : "fell"} ${pct(Math.abs(CB[p + "_var_real"]))}. ` +
        (p === "gasoil" ? `Half of the country's gas stations sold ${nombre} for more than ${n0(CB[p])} pesos a liter and half for less. ` : "") +
        `The highest median was in ${nom(alto[0])} (${n0(alto[1])} pesos a liter) and the lowest in ${nom(bajo[0])} (${n0(bajo[1])}). ` +
        `Stations report late: ${per(CB.mes)} is the latest month in which nearly all of them reported.`;
    },
  };
});
// lo de la parte de esta página (scripts/partes/movilidad.js), después de correrla: sus notas y los textos de sus gráficos
EN.anotar("movilidad", () => {
  const su = R.sube, au = R.autos, CB = R.combustibles;
  EN.notas({
    "sube-nota": `The number of distinct cards that recorded at least one trip during the day. The chart uses the median of each month's ` +
      `weekdays, so holidays and strikes do not pull the monthly figure down. In ${per(su.mes)}, ${n1(su.colectivo_millones)} million cards ` +
      `were used each day on buses, ${n0(su.tren_miles)},000 on trains and ${n0(su.subte_miles)},000 on the subway (a card used on more than ` +
      `one mode counts in each). SUBE works in the Buenos Aires metropolitan area and in dozens of cities across the country. It does not ` +
      `cover cities with their own payment systems. It counts cards, not passengers: people who pay with a bank card, a phone or a QR code, ` +
      `where that is possible, do not appear. ` +
      (su.faltan.length ? `The source publishes no days for ${lista(su.faltan.map(m => per(m)))}: the chart leaves a gap. ` : "") +
      (su.lancha_salto ? `Starting in ${per(su.lancha_salto)}, the number of cards used on boats multiplies from one month to the next, and ` +
        `the source does not explain why. ` : "") +
      `Latest day available in the source: ${dia(su.ultimo_dia)}.`,
    // la cifra destacada ya dice las tarjetas en trenes: el texto empieza por los subtes
    "sube-modos": `On a typical weekday in ${per(su.mes)}, ${n0(su.subte_miles)},000 SUBE cards were used on the subway. In the first ` +
      `weekdays of March 2020, before the COVID-19 lockdown, there were ${n0(su.tren_pre_miles)},000 on trains and ${n0(su.subte_pre_miles)},000 ` +
      `on the subway. Compared with then, trains have ${pct(Math.abs(su.tren_vs_pre))} ${masMenos(su.tren_vs_pre)} cards and buses ` +
      `${pct(Math.abs(su.colectivo_vs_pre))} ${masMenos(su.colectivo_vs_pre)}. The subway has ${pct(Math.abs(su.subte_vs_pre))} ` +
      `${masMenos(su.subte_vs_pre)}, but that gap does not measure riders: since December 2024, some subway trips have been paid without ` +
      `SUBE and are not in this data.`,
    "sube-modos-nota": `The median number of distinct cards that rode each mode on each weekday. The subway runs only in Buenos Aires City, ` +
      `and trains that take SUBE run mostly in the metropolitan area. Since December 2024, the subway has accepted contactless bank cards and ` +
      `phones, and since May 2025, QR code payments. Those trips do not use SUBE and are not in this data, so the drop in subway cards is not ` +
      `the same as a drop in riders.`,
    "patentes-nota": `First registrations of new (zero-kilometer) vehicles. Motor vehicles include cars, pickups and trucks. Motorcycle data ` +
      `starts in ${au.motos_ini}.`,
    "combustibles-nota": `The median of the pump prices that each gas station reports for the month to the Secretariat of Energy ` +
      `(Resolution 1104 of 2004): half of the stations charge more and half less. Only retail sales at pumps that sold fuel during the ` +
      `month are included. Prices below half or above twice the national median are excluded: most of them were entered divided by 1,000. ` +
      `Regular gasoline (nafta súper) is 92 to 95 octane, and diesel is grade 2. Stations report late: the latest month is the most recent one ` +
      `in which nearly all of them reported (${n0(CB.estaciones)} sold regular gasoline to the public in ${per(CB.mes)}). The month-by-month ` +
      `series converts prices to ${per(CB.mes)} pesos with the consumer price index of INDEC (National Institute of Statistics and Censuses). The year-by-year series is the average of the ` +
      `median for the 12 months of each year, starting in ${CB.anual_ini}, the first full year after the resolution took effect, and ` +
      `converts prices to ${CB.anual_ult} pesos with the GDP deflator published by the World Bank, because INDEC's national consumer price ` +
      `index begins in December 2016.`,
    "patentes-prov-nota": `The province is the one where the vehicle was registered, which is not always where it is used. That is why some ` +
      `jurisdictions show very high figures. Population is the INDEC (National Institute of Statistics and Censuses) projection for ` +
      `${R.anio_pob_ficha.patentamientos_provincias}, the same year.`,
  });
  EN.textos("movilidad", {
    marzo: "March 2020, before the lockdown", marzoCorto: "March 2020", trenesMarzo: "Trains, March 2020", trenesMarzoCorto: "Trains, March 2020",
    tarjetas: "Cards", trenes: "Trains", subtes: "Subway", autos: "Cars", motos: "Motorcycles", todoElPais: "Argentina",
    millones2: v => n2(v / 1e6) + "M", millones1: v => n1(v / 1e6) + "M", miles: v => n0(v / 1e3) + "K",
    mes: d => { const [y, m] = d.periodo.split("-"); return `${mes(+m)} ${y}`; }, mesPer: p => per(mesPer(p)),
    pais: v => `Argentina ${v}`, nomProv: nom,
    enProv: (t, v, cuando) => ` In ${nom(t)}, ${n0(v)} pesos in ${per(String(cuando))}.`,
    combTip: (d, p) => `<b>${d.territorio}</b><br>${n0(d[p])} pesos a liter<br>${n0(d[p + "_estaciones"])} stations<br>In ${per(CB.mes_antes)}: ${n0(d[p + "_antes"])}`,
  });
});
})();
