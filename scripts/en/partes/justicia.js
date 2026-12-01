// La página Justicia en inglés (docs/roadmap/INGLES.md, etapa 3): lo que escribe el código en sus fichas, con la redacción de un medio de
// datos en inglés y los mismos datos que el castellano (scripts/partes/justicia.js y datina.js). Ninguna cifra va escrita a mano. 03 lo
// publica en sitio/en/partes/justicia.js y lo pide sitio/en/justicia.html después de nucleo.js y comun.js, antes de datina.js. Los textos
// fijos de las fichas y de la página van en scripts/en/textos.json, con los nombres de los máximos tribunales en "valores". Solo textos: los
// gráficos son los del castellano, que leen sus rótulos y sus cuadros de TXP.justicia. Tono neutro, como en castellano.
(() => {
const {per, nom, lista, val, Mayus} = EN;
// "junio de 2026" en inglés
const fecha = f => per(f);
// las interpretaciones que están en TX del núcleo
EN.anotar("TX", () => {
  const C = R.justicia.corte, F = R.justicia.federal, M = R.justicia.mp, P = R.justicia.prov;
  return {
    "corte-casos": `In ${C.hasta}, ${n0(C.ingresados)} cases reached the Supreme Court, ${n1(C.veces_ingresados)} times as many as in ${C.desde}, ` +
      `and the Court resolved ${n0(C.resueltos)} with ${n0(C.fallos)} rulings: a single ruling can close several identical cases at once. Of ` +
      `the cases that reached the Court, ${pct(C.previsional_pct)} went to the clerk's office that handles social security matters, such as ` +
      `retirement and other pensions. ` +
      (C.saldo_desde ? `Since ${C.saldo_desde}, more cases have reached the Court each year than it has resolved: from ${C.saldo_desde} through ` +
        `${C.hasta}, ${n0(C.saldo)} more cases reached it than it resolved. ` : "") +
      `From ${C.desde} through ${C.hasta}, the Court resolved the most cases in ${C.max_res_anio} (${n0(C.max_res)}) and the fewest in ` +
      `${C.min_res_anio} (${n0(C.min_res)}).`,
    "jueces-federales": `In ${fecha(F.fecha)}, the federal courts had ${n0(F.cargos)} judgeships in ${n0(F.organos)} first-instance courts, ` +
      `appeals courts and oral criminal courts in operation. Of the judgeships without a permanent judge, ${n0(F.subrogante)} were covered by a ` +
      `substitute: another judge, an ad hoc judge (conjuez) or a court secretary (a senior staff lawyer) appointed to stand in for the ` +
      `permanent judge. The other ${n0(F.sin_cubrir)} had no one appointed. In ${fecha(F.fecha_ant)}, ${pct(F.pct_sin_titular_ant)} of ` +
      `judgeships had no permanent judge. Relative to population, ${nom(F.max.territorio)} has ${n1(F.max.valor)} judgeships per 100,000 ` +
      `residents` + (F.max.codigo === "02" ? `, because the federal courts that hear cases from the whole country are also there,` : "") +
      ` and ${nom(F.min.territorio)} has ${n1(F.min.valor)}. The national average is ${n1(F.cada_100mil)}.`,
    "fiscalias-federales": (() => { const f = T.fiscalias_defensorias_federales, tot = d => d.fiscalias_cada_100mil + d.defensorias_cada_100mil,
        mx = f.reduce((a, d) => tot(d) > tot(a) ? d : a), mn = f.reduce((a, d) => tot(d) < tot(a) ? d : a);
      return `Prosecutors' offices investigate federal crimes and bring charges. Public defenders' offices defend people who do not have a ` +
        `private lawyer. Each prosecutor's or public defender's office may have more than one position. In ${fecha(M.fecha)}, ` +
        `${n0(M.fiscalias_cargos_sin_titular)} of the ${n0(M.fiscalias_cargos)} prosecutor positions had no permanent holder, and neither did ` +
        `${n0(M.defensorias_cargos_sin_titular)} of the ${n0(M.defensorias_cargos)} public defender positions. Counting prosecutors' and ` +
        `public defenders' offices together, ${nom(mx.territorio)} has ${n1(tot(mx))} per 100,000 residents and ${nom(mn.territorio)} has ` +
        `${n1(tot(mn))}.`; })(),
    "cortes-provinciales": (() => {
      const v = P.cortes_vacantes.map((c, i) => i ? `${nom(c.territorio)} ${c.ministros} of ${c.ley}`
        : `the high court of ${nom(c.territorio)} had ${c.ministros} of its ${c.ley} seats filled`);
      const l = lista(v);
      return `The number of seats set by law could be confirmed for ${P.cortes_ley} of the 24 high courts. Of those, ${P.cortes_completas} had ` +
        `all their seats filled as of October 31, ${P.anio}` + (l ? `. ${Mayus(l)}` : "") +
        `. Of the ${n0(P.ministros)} justices on the high courts of the provinces and Buenos Aires City, ${n0(P.ministras)} were women. ` +
        `Argentina's Supreme Court currently has ${R.corte.hoy.length} of the ${R.corte.ley_hoy} justices set by law.`; })(),
    "justicia-provincial": `The courts of the provinces and Buenos Aires City had ${n0(P.magistratura)} judges, ${n0(P.fiscales)} prosecutors ` +
      `and ${n0(P.defensores)} public defenders, not counting the federal courts. ${Mayus(nom(P.max.magistratura.territorio))} has the most ` +
      `judges relative to its population, ${n1(P.max.magistratura.valor)} per 100,000 residents, and ${nom(P.min.magistratura.territorio)} the ` +
      `fewest, ${n1(P.min.magistratura.valor)}. The difference depends partly on how many justice of the peace courts each province has` +
      (P.min.magistratura.territorio === "CABA" ? `. In Buenos Aires City, in addition, most ordinary courts (civil, commercial, labor and ` +
        `criminal) belong to the National Courts, which this count does not include` : "") +
      `. For prosecutors, the national average${P.mp_unico.length ? `, not counting ${lista(P.mp_unico.map(m => nom(m.territorio)))},` : ""} ` +
      `is ${n1(P.pais.fiscales)} per 100,000 residents, and for public defenders, ${n1(P.pais.defensores)}.`,
  };
});
// lo de la parte de esta página (scripts/partes/justicia.js), después de correrla: sus notas y los textos de sus gráficos
EN.anotar("justicia", () => {
  const C = R.justicia.corte, F = R.justicia.federal, M = R.justicia.mp, P = R.justicia.prov;
  const LAB = {fiscales: "prosecutors", defensores: "public defenders", magistratura: "judges", ministros: "high court justices"};
  const sinLey = 24 - P.cortes_ley;
  EN.notas({
    "corte-casos-nota": `A case is a file that reaches the Court. Most are appeals against rulings by other courts. A resolved case is one that ` +
      `received, during the year, the decision that closes it at the Court, even if the matter continues in another court. A single ruling ` +
      `can close many identical cases at once: in ${C.hasta}, the Court signed ${n0(C.fallos)} rulings at ${C.acuerdos} sessions of its justices` +
      (C.fallos_ant ? `, and in ${C.hasta - 1}, ${n0(C.fallos_ant)}` : "") + `. The Court's Statistics Office publishes the series, which starts ` +
      `in ${C.desde}, only as PDF files and interactive dashboards: the figures were entered by hand, each with the page it comes from, and the ` +
      `number of rulings is available from ${C.fallos_desde} on. The annual notes of the Court's Judicial Information Center, which predate this ` +
      `series, counted cases differently and are not combined with it.`,
    "jueces-federales-nota": `A judgeship is a judge's seat on a first-instance court, an appeals court or an oral criminal court: an appeals ` +
      `court or an oral criminal court has several. The count covers the judgeships of courts in operation. There are ` +
      `${n0(F.sin_funcionar_cargos)} more judgeships in ${n0(F.sin_funcionar_organos)} first-instance courts, appeals courts and oral criminal ` +
      `courts created by law that are not yet in operation. The count does not include the Supreme Court. The National Courts, which are the ` +
      `ordinary courts of Buenos Aires City (civil, commercial, labor and criminal), have another ${n0(F.nacional_cargos)} judgeships, ` +
      `${n0(F.nacional_sin_titular)} without a permanent judge, and are left out of the bars so that the provinces can be compared. Ministry ` +
      `of Justice roster as of ${fecha(F.fecha)}, and population projected by INDEC (National Institute of Statistics and Censuses) for ` +
      `${R.anio_pob_ficha.justicia_federal_provincias}, the year of the roster.`,
    "fiscalias-federales-nota": `A prosecutor's or public defender's office may have more than one position. The count covers the offices in ` +
      `operation. The figures come from the latest Ministry of Justice roster that includes prosecutors and public defenders: the ` +
      `${fecha(F.fecha)} roster includes only judges. The count does not include the Attorney General's Office or the Public Defender ` +
      `General's Office. Buenos Aires City also has ${n0(M.nacional_fiscalias)} prosecutors' offices and ${n0(M.nacional_defensorias)} public ` +
      `defenders' offices of the National Courts, the City's ordinary courts, which are not in the bars. The population is the one projected ` +
      `by INDEC (National Institute of Statistics and Censuses) for ${R.anio_pob_ficha.fiscalias_defensorias_federales}, the year of the roster.`,
    "cortes-provinciales-nota": `The provinces give their high courts different names: Supreme Court, Superior Tribunal or Superior Court of ` +
      `Justice. The sitting justices are those each judiciary entered in the Gender Map of the Supreme Court's Women's Office, as of October ` +
      `31, ${P.anio}. The seats set by law come from each province's current constitution or organic law, and are shown only where the text ` +
      `states the number` + (sinLey > 0 ? `. In ${sinLey} ${sinLey === 1 ? "jurisdiction" : "jurisdictions"}, the constitution gives only a ` +
        `minimum or a range, and the text of the law that sets the number was not found` : "") + `.`,
    "justicia-provincial-nota": (() => {
      const faltan = Object.entries(P.anteriores).filter(([, l]) => l.length).map(([k, l]) => `${LAB[k]} in ${lista(l.map(nom))}`);
      const ant = faltan.length ? [`In ${P.anio}, no data were entered for ${faltan.length > 1 ? faltan.slice(0, -1).join(", for ") + " or for " +
        faltan.at(-1) : faltan[0]}: the ${P.anio_ant} figures are shown, as in the published Map.`] : [];
      const bajas = Object.entries(P.bajas).flatMap(([k, l]) => l.map(b => `In ${P.anio}, ${nom(b.territorio)} reported ${n0(b.v)} ${LAB[k]}, ` +
        `compared with ${n0(b.ant)} in ${P.anio_ant}: that is what the province entered.`));
      return `These are the people in each position as of October 31, ${P.anio}, not the positions set by law: a vacant court is not ` +
        `counted. Judges include the justices of the high court, appeals judges, members of multi-judge courts and justices of the peace, ` +
        `whose courts are many in some provinces and few in others. Prosecutors include the attorneys general, and public defenders include ` +
        `the public defenders general. ` + [...ant, ...bajas].join(" ") + " " +
        P.mp_unico.map(m => `${nom(m.territorio)} has a single public ministry, which enters its prosecutors and public defenders together ` +
          `(${n0(m.v)}), so it is left out of the “Prosecutors” and “Public defenders” views.`).join(" ") +
        ` The count does not include the federal courts or the National Courts of Buenos Aires City. Each jurisdiction enters its data in the ` +
        `Gender Map of the Argentine Judiciary, compiled by the Supreme Court's Women's Office. Each figure is divided by the population ` +
        `projected by INDEC (National Institute of Statistics and Censuses) for its year.`; })(),
  });
  EN.textos("justicia", {
    llegaron: "Cases received", resueltos: "Cases resolved", ejeMil: v => v === 0 ? "0" : n0(v / 1000) + "K",
    corteXl: d => `${d.anio}` + (d.fallos ? `<br><span class="suave">${n0(d.fallos)} rulings at ${d.acuerdos} sessions</span>` : ""),
    titular: "With a permanent judge", subrogante: "No permanent judge, with a substitute", sinCubrir: "No permanent judge or substitute",
    fiscalias: "Prosecutors' offices", defensorias: "Public defenders' offices", ministros: "Sitting justices",
    vacantesLey: "Vacant seats (of those set by law)",
    pais: v => `Argentina ${v}`,
    juecesTip: d => `<b>${d.territorio}</b><br>${n1(d.cargos_cada_100mil)} judgeships per 100,000 residents<br>${n0(d.cargos)} federal judgeships`,
    cortesFin: d => d.miembros_ley != null ? `${n0(d.ministros)} of ${n0(d.miembros_ley)}` : n0(d.ministros),
    cortesTip: d => `<br>${val(d.tribunal)}` + (d.miembros_ley != null ? `<br>The law sets ${d.miembros_ley} seats` : "<br>Number of seats not " +
      "verified in the law"),
    jpNombre: {magistratura: "judges", fiscales: "prosecutors", defensores: "public defenders"},
    jpTip: (d, m, k, P) => `<b>${d.territorio}</b><br>${n1(d[k])} ${({magistratura: "judges", fiscales: "prosecutors", defensores: "public defenders"})[m]} ` +
      `per 100,000 residents<br>${n0(d[m])} in total` + (d[m + "_anio"] !== P.anio ? `<br>Data for ${d[m + "_anio"]}` : ""),
  });
});
})();
