// La página Deportes en inglés (docs/roadmap/INGLES.md, 28 de diciembre de 2026): lo que escribe el código en sus fichas, con la redacción de un
// medio de datos en inglés y los mismos datos que el castellano (scripts/partes/deportes.js y datina.js). Ninguna cifra va escrita a mano. 03 lo
// publica en sitio/en/partes/deportes.js y lo pide sitio/en/deportes.html después de nucleo.js y comun.js, antes de datina.js. Los textos fijos
// de las fichas y de la página van en scripts/en/textos.json. Los valores de las tablas (países, sedes, deportes, pruebas, torneos, medallas y
// las marcas de las candidatas) pasan por "valores": uno nuevo sin su inglés frena el armado. Los nombres de personas y de clubes quedan como
// son. Fútbol es "soccer", y la fase regular de un torneo, "group stage", con las zonas como grupos (Zona A, "Group A").
(() => {
const {per, val, lista, art, Mayus} = EN;
// un deporte, una medalla o una fase dentro de una oración ("track and field", "silver"): en minúscula, salvo las siglas ("BMX freestyle cycling")
const min = s => /^[A-Z]{2}/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1);
const deporteMin = d => min(val(d)), medallaMin = m => min(val(m));
const pl = (n, uno, varios) => `${n0(n)} ${n === 1 ? uno : varios}`;
const partidos = n => pl(n, "match", "matches");
const goles = n => pl(n, "goal", "goals");
const puntos = n => pl(n, "point", "points");
// "2004 and 2008"
const anios = xs => lista(xs.map(String));
// los países en una oración, con su artículo
const paisT = s => art(val(s));
// los torneos: "the 2026 Clausura tournament"
const torneo = () => `the ${R.deportes.lpf_anio} ${R.deportes.lpf_ut_torneo} tournament`;
const cuenta = ps => lista(ps.map(([m, n]) => `${n0(n)} ${medallaMin(m)}`));  // "7 gold, 7 silver and 10 bronze"
// "the round of 16", para decir hasta dónde llegó un equipo o qué se jugó
const FASE = {regular: "the group stage", octavos: "the round of 16", cuartos: "the quarterfinals", semifinal: "the semifinals", final: "the final"};
// el historial entre dos clubes (textoHistorial en datina.js)
const historial = s => !s.pj ? `${s.a} and ${s.b} have never played each other in the first division.` :
  `Since ${s.desde}, ${s.a} and ${s.b} have played ${partidos(s.pj)} in Argentina's first division: ${s.a} won ${n0(s.ga)}, ${s.b} won ${n0(s.gb)} and ` +
  `${s.e === 1 ? "1 was a draw" : `${n0(s.e)} were draws`}. ` + (s.adelante ? `${s.adelante} has led the series since ${s.adelante_desde}.` : "The series is tied.");
// las interpretaciones que están en TX del núcleo
EN.anotar("TX", () => {
  const d = R.deportes;
  return {
    "olim-medallas": `Of Argentina's ${n0(d.olim_medallas)} Olympic medals, ${n0(d.olim_oro)} were gold, ${n0(d.olim_plata)} silver and ${n0(d.olim_bronce)} bronze. ` +
      (d.olim_max_anios.length > 1 ? `The ${anios(d.olim_max_anios)} Games brought the most medals, ${n0(d.olim_max)} each` :
        `The ${d.olim_max_anios[0]} Games brought the most medals, ${n0(d.olim_max)}`) + `. ` +
      `Since ${d.olim_ini_oficial}, the delegation has come home without a medal ` +
      `${d.olim_sin_medalla.length === 1 ? `only once, from ${sedeAnio(d.olim_sin_medalla[0])}` : `from ${lista(d.olim_sin_medalla.map(sedeAnio))}`}. ` +
      `In ${val(d.olim_ult_sede)} in ${d.olim_ult}, it won ${d.olim_ult_medallas === 1 ? "one" : n0(d.olim_ult_medallas)}.`,
    "olim-deportes": `${val(d.olim_dep_1)} has brought Argentina more Olympic medals than any other sport: ${n0(d.olim_dep_1_n)}, including ${n0(d.olim_dep_1_oro)} gold. ` +
      `Argentina has won medals in ${n0(d.olim_deportes)} sports. ` + (d.olim_oro_ult.length > 1
        ? `Its latest golds went to ${lista(d.olim_oro_ult.map((g, i) => `${g}, in ${deporteMin(d.olim_oro_ult_dep[i])}`))}`
        : `Its latest gold went to ${d.olim_oro_ult[0]}, in ${deporteMin(d.olim_oro_ult_dep[0])}`) + `, in ${d.olim_oro_ult_anio}.`,
    "olim-atletas": `At the ${val(d.olim_ult_sede)} Olympics in ${d.olim_ult}, ${n0(d.olim_ult_atletas)} athletes competed for Argentina, including ` +
      `${n0(d.olim_ult_mujeres)} women (${pct(d.olim_pct_mujeres_ult)}). The largest number was at the ${val(d.olim_atl_max_sede)} Olympics in ` +
      `${d.olim_atl_max_anio}: ${n0(d.olim_atl_max)}. Argentina has competed in ${n0(d.olim_inv_ediciones)} Winter Games, most recently ` +
      `${val(d.olim_inv_ult_sede)} ${d.olim_inv_ult}, and has never won a medal there.`,
    "olim-medallistas": `${lista(d.olim_mt_max_quienes.map((q, i) => `${q} (${deporteMin(d.olim_mt_max_deportes[i])})`))} ` +
      `${d.olim_mt_max_quienes.length > 1 ? `have won more Olympic medals than any other Argentine athletes: ${n0(d.olim_mt_max)} each` : `has won more Olympic medals than any other Argentine athlete: ${n0(d.olim_mt_max)}`}. ` +
      `${n0(d.olim_mt_3)} athletes have three medals or more, and ${n0(d.olim_mt_3_dep_n)} of them are from ${deporteMin(d.olim_mt_3_dep)}.` +
      (d.olim_mt_oro_max > 1 ? ` ${lista(d.olim_mt_oro_quienes.map((q, i) => `${q} (${deporteMin(d.olim_mt_oro_deportes[i])}, ` +
        `${lista(d.olim_mt_oro_detalle[i].split(" · ").filter(x => x.endsWith("oro")).map(x => x.slice(0, 4)))})`))} ` +
        `${d.olim_mt_oro_quienes.length > 1 ? "are the only Argentine athletes" : "is the only Argentine athlete"} with ${n0(d.olim_mt_oro_max)} gold medals.` : ""),
    "dep-candidatas": `${d.dpc_fih_quien} was named Player of the Year by the International Hockey Federation (FIH) ${n0(d.dpc_fih_max)} times, more than anyone else in field hockey. ` +
      `${lista(d.dpc_oros.map((q, i) => `${q} (${deporteMin(d.dpc_oros_dep[i])})`))}` +
      (d.dpc_oros.length > 1 ? " are the only Argentine women with an Olympic gold medal, won alone or on a team" : " is the only Argentine woman with an Olympic gold medal, won alone or on a team") +
      `${new Set(d.dpc_oros_anios).size === 1 ? `, in ${d.dpc_oros_anios[0]}` : ""}. ` +
      `Of Argentina's ${n0(d.olim_medallas)} Summer Olympic medals, ${n0(d.dpc_med_mujeres)} came in women's or mixed events, ` +
      `and ${n0(d.dpc_med_siglo20)} of those came before 2000${d.dpc_med_siglo20_plata ? ", all silver" : ""}.`,
    "mund-instancia": `Argentina has played in ${n0(d.fut_jugados)} of the ${n0(d.fut_mundiales)} World Cups and won the title in ${anios(d.fut_titulos)}. ` +
      `It lost the final in ${anios(d.fut_finales_perdidas)}${d.fut_semis_perdidas === 0 ? " and has never been knocked out in a semifinal" : ""}. ` +
      `It did not take part in ${anios(d.fut_no_participo)}${d.fut_no_clasifico.length ? ` and did not qualify in ${anios(d.fut_no_clasifico)}` : ""}.`,
    "mund-partidos": `In its ${n0(d.fut_jugados)} World Cups, Argentina has played ${partidos(d.fut_pj)}: it won ${n0(d.fut_g)}, drew ${n0(d.fut_e)} and lost ${n0(d.fut_p)}. ` +
      `It scored ${goles(d.fut_gf)} and conceded ${n0(d.fut_gc)}. ${pl(d.fut_pen_g + d.fut_pen_p, "match", "matches")} went to a penalty shootout, and Argentina won ${n0(d.fut_pen_g)}. ` +
      `In ${d.fut_mund_ult}, it won ${n0(d.fut_ult_g)} of its ${partidos(d.fut_ult_pj)}.`,
    "mund-goleadores": `${d.fut_gol_1} has scored more World Cup goals than any other Argentine: ${n0(d.fut_gol_1_n)}, at ${n0(d.fut_gol_1_mund)} tournaments, ` +
      `including ${n0(d.fut_gol_1_ult_n)} in ${d.fut_gol_1_ult}. ${d.fut_gol_2} is second, with ${n0(d.fut_gol_2_n)}. In all, ${n0(d.fut_goleadores)} players ` +
      `have scored for Argentina at a World Cup. In assists, recorded since ${d.fut_asi_ini}, ` +
      `${d.fut_asi_1 === d.fut_gol_1 ? `${d.fut_asi_1} is also first` : `${d.fut_asi_1} is first`}, with ${n0(d.fut_asi_1_n)}, followed by ${d.fut_asi_2}, with ${n0(d.fut_asi_2_n)}.`,
    "sel-rivales": `Since ${d.fut_sel_ini}, the senior men's team has played ${partidos(d.fut_sel_pj)} against ${n0(d.fut_rivales)} national teams: it won ${n0(d.fut_sel_g)}, ` +
      `drew ${n0(d.fut_sel_e)} and lost ${n0(d.fut_sel_p)}. ${Mayus(paisT(d.fut_riv_1))} is the opponent it has faced most: ${partidos(d.fut_riv_1_pj)}, with ` +
      `${pl(d.fut_riv_1_g, "Argentine win", "Argentine wins")}, ${pl(d.fut_riv_1_e, "draw", "draws")} and ${pl(d.fut_riv_1_p, "loss", "losses")}. ` +
      `Against Brazil, it has played ${n0(d.fut_bra_pj)}: it won ${n0(d.fut_bra_g)}, drew ${n0(d.fut_bra_e)} and lost ${n0(d.fut_bra_p)}.`,
    "tit-clubes": `${d.tit_1} is the club with the most first-division titles: ${n0(d.tit_1_n)}, ${n0(d.tit_1_pro)} of them in the professional era. ` +
      `${d.tit_2} follows with ${n0(d.tit_2_n)}, and ${d.tit_3} has ${n0(d.tit_3_n)}. From ${d.tit_ini} through ${d.tit_ult}, ${n0(d.tit_clubes)} clubs won a title, ` +
      `${n0(d.tit_clubes_pro)} of them in the professional era. ${d.tit_ama}, with ${n0(d.tit_ama_n)} titles from ${d.tit_ama_ini} through ${d.tit_ama_fin}, ` +
      `won the most in the amateur era. The latest title, ` +
      `${d.tit_ult_torneo.startsWith("Campeón de Liga") ? `awarded for the ${d.tit_ult} annual standings` : `the ${d.tit_ult} ${val(d.tit_ult_torneo).replace(/^Torneo (.+)$/, "$1 tournament")}`}, went to ${d.tit_ult_campeon}.`,
    "tit-historia": `${d.tit_ant} alone had the most titles from ${d.tit_ant_desde} through ${d.tit_ant_hasta}. After that, ${lista(d.tit_entre)} each held that position at some point, alone or tied. ` +
      `Since ${d.tit_lider_desde}, ${d.tit_lider} has been the club with the most titles: it had ${n0(d.tit_1_n)} as of ${d.tit_ult}, ` +
      `${n0(d.tit_1_n - d.tit_2_n)} more than ${d.tit_2}.`,
    "tit-decadas": `Of the ${n0(d.tit_total)} first-division titles from ${d.tit_ini} through ${d.tit_ult}, ${n0(d.tit_cinco_n)} went to the five clubs with the ` +
      `most titles (${pct(d.tit_cinco_pct)}). In the professional era, which began in ${d.tit_pro_ini}, they won ${n0(d.tit_cinco_pro)} of ` +
      `${n0(d.tit_pro)} (${pct(d.tit_cinco_pct_pro)}).` +
      (d.tit_dec_todos.length ? ` They won every title in the ${lista(d.tit_dec_todos.map(x => `${x}s`))}.` : "") +
      ` Since ${d.tit_rec_desde}, they have won ${n0(d.tit_rec_cinco)} of ${n0(d.tit_rec_n)}, and there have been ${n0(d.tit_rec_clubes)} different champions.`,
    "hc-duelo": historial(d.hc_def),
    "hc-series": (() => {
      const c = d.hc_cl, p = c[0], u = c[c.length - 1], s = d.hc_s1;
      const orden = x => x.ga >= x.gb ? [x.a, x.ga, x.b, x.gb] : [x.b, x.gb, x.a, x.ga];
      const [p1, pg1, p2, pg2] = orden(p), [u1, ug1, u2, ug2] = orden(u);
      return `Of the ${n0(c.length)} classic rivalries, the closest is ${p.a} vs. ${p.b}: in ${partidos(p.pj)} in Argentina's first division, ${p1} won ${n0(pg1)}, ` +
        `${p2} won ${n0(pg2)} and ${p.e === 1 ? "1 was a draw" : `${n0(p.e)} were draws`}. The least evenly matched is ${u.a} vs. ${u.b}: of ${partidos(u.pj)}, ${u1} won ${n0(ug1)} and ` +
        `${u2} won ${n0(ug2)}. ` + (s.a === p.a && s.b === p.b
          ? `${p.a} and ${p.b} are also the two clubs that have met most often in the first division.`
          : `The two clubs that have met most often in the first division are ${s.a} and ${s.b}: ${partidos(s.pj)}.`);
    })(),
    // la temporada: con la fase regular en juego o terminada, uno o varios en el primer puesto, y con más de tres, la cantidad
    "temp-tabla": (() => {
      const L1 = d.lpf_lider, varios = L1.length > 1, muchos = L1.length > 3, dif = d.lpf_lider_pts - d.lpf_seg_pts, c = d.lpf_campeones;
      const seg = d.lpf_seg.length > 3 ? `the next ${n0(d.lpf_seg.length)} clubs` : lista(d.lpf_seg);
      const regular = d.lpf_regular_jugados < d.lpf_regular_total
        ? ` ${n0(d.lpf_regular_jugados)} of the ${n0(d.lpf_regular_total)} group-stage matches ${d.lpf_regular_jugados === 1 ? "has" : "have"} been played.` : "";
      const campeones = c.Apertura ? ` ${c.Apertura} won the Apertura tournament` + (c.Clausura ? `, and ${c.Clausura} won the Clausura.` : ".") : "";
      return (muchos ? `${n0(L1.length)} clubs are tied for first place` : `${lista(L1)} ${varios ? "have" : "has"} the most points`) +
        ` in the group stages of the ${d.lpf_anio} season: ${muchos ? puntos(d.lpf_lider_pts) : n0(d.lpf_lider_pts)}` +
        `${varios ? " each" : ` in ${partidos(d.lpf_lider_pj)}`}, ` +
        (dif > 0 ? `${n0(dif)} more than ${seg}.` : `the same as ${seg}, which ` +
          `${d.lpf_seg.length > 1 ? "rank" : "ranks"} lower on goal difference or goals scored.`) + regular + campeones;
    })(),
    "temp-puntos": (() => {
      const fin = d.lpf_regular_jugados === d.lpf_regular_total, varios = d.lpf_lider.length > 1;
      const quienes = d.lpf_lider.length > 3 ? `The ${n0(d.lpf_lider.length)} clubs tied for first place` : lista(d.lpf_lider);
      return `${quienes} ${fin ? "earned" : varios ? "have earned" : "has earned"} ${puntos(d.lpf_lider_pts)}` +
        `${varios ? " each in" : ` in ${partidos(d.lpf_lider_pj)} in`} the group stages of the ${d.lpf_anio} season` + (fin ? "." : `, through ${per(d.lpf_hasta)}.`) +
        (d.lpf_punta_desde && !varios ? ` From its match No. ${n0(d.lpf_punta_desde)} on, no other club had more points than ${d.lpf_lider[0]} after the same number of matches.` : "");
    })(),
    "temp-partidos": (() => {
      const UNO = {regular: "one match", octavos: "one round-of-16 match", cuartos: "one quarterfinal", semifinal: "one semifinal", final: "the final"};
      const n = d.lpf_ud_n, g = d.lpf_ud_goles, fases = d.lpf_ud_fases, pen = d.lpf_ud_penales;
      // un solo día, "On December 12, 2026", y varios, "From December 6 through 9, 2026"
      const cuando = `${d.lpf_ud_periodo.startsWith("el ") ? "On" : "From"} ${per(d.lpf_ud_periodo)}`;
      const total = ` ${d.lpf_ut_estado === "terminado" ? "The whole tournament had" : "So far, the tournament has had"} ${goles(d.lpf_ut_goles)} in ${partidos(d.lpf_ut_n)}, an average of ${sin0(n1(d.lpf_ut_goles_pp))} per match.`;
      if (n === 1) return `${cuando}, ${UNO[fases[0]]} of ${torneo()} was played. It ${g === 0 ? "ended scoreless" : `had ${goles(g)}`}` +
        `${pen ? " and was decided by a penalty shootout" : ""}.` + total;
      return `${cuando}, ${n0(n)} matches were played in ${fases.length > 1 || fases[0] !== "regular" ? `${lista(fases.map(f => FASE[f]))} of ` : ""}${torneo()}, ` +
        `${g === 0 ? "with no goals" : `with ${goles(g)}`} (${sin0(n1(d.lpf_ud_goles_pp))} per match).` +
        (pen ? ` ${pen === 1 ? "One was decided by a penalty shootout" : `${n0(pen)} were decided by penalty shootouts`}.` : "") + total;
    })(),
    "temp-zonas": (() => {
      const est = d.lpf_ut_estado, f = d.lpf_ut_fin;
      const ORD = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"];
      const zona = z => {
        const l = d.lpf_ut_lideres[z], pts = puntos(d.lpf_ut_lideres_pts[z]), quienes = l.length > 3 ? `${n0(l.length)} clubs` : lista(l);
        if (est === "regular") return l.length > 1 ? `In Group ${z}, ${quienes} are tied for first place, with ${pts} each.` : `In Group ${z}, ${l[0]} is first, with ${pts}.`;
        return l.length > 1 ? `${quienes} earned ${pts} each, the most in Group ${z}.` : `${l[0]} finished first in Group ${z}, with ${pts}.`;
      };
      let ini;
      if (est === "terminado") {
        const loc = f.local === f.campeon, rival = loc ? f.visitante : f.local, gC = loc ? f.gl : f.gv, gR = loc ? f.gv : f.gl;
        ini = `${f.campeon} won ${torneo()} on ${per(f.dia)}: ` + (f.pl != null
          ? `it drew ${gC}-${gR} with ${rival} in the final and won the penalty shootout ${loc ? f.pl : f.pv}-${loc ? f.pv : f.pl}`
          : `it beat ${rival} ${gC}-${gR} in the final${f.alargue ? ", after extra time" : ""}`) +
          `. In the group stage it had finished ${ORD[f.puesto - 1] || `in position ${f.puesto}`} in Group ${f.zona}. `;
      } else if (est === "eliminatorias") ini = `${Mayus(torneo())} is in its knockout stage, and the group stage is over. `;
      else ini = `${n0(d.lpf_ut_regular_jugados)} of the ${n0(d.lpf_ut_regular_total)} group-stage matches of ${torneo()} ${d.lpf_ut_regular_jugados === 1 ? "has" : "have"} been played. `;
      return ini + d.lpf_ut_zonas.map(zona).join(" ");
    })(),
    "temp-goleadores": `${d.lpf_goleador.length > 3 ? `${n0(d.lpf_goleador.length)} players`
      : lista(d.lpf_goleador.map((j, i) => `${j} (${lista(d.lpf_goleador_clubes[i])})`))} ` +
      `${d.lpf_goleador.length > 1 ? "have scored" : "has scored"} the most goals in the ${d.lpf_anio} Argentine first-division season, ` +
      `with ${n0(d.lpf_goleador_n)}${d.lpf_goleador.length > 1 ? " each" : ""}. The ${partidos(d.lpf_jugados)} played through ` +
      `${per(d.lpf_hasta)}, had ${goles(d.lpf_goles)}, an average of ${sin0(n1(d.lpf_goles_pp))} per match.`,
  };
});
// "Montreal 1976", como lo da el resumen, en inglés
const sedeAnio = s => { const m = String(s).match(/^(.+) (\d{4})$/); return m ? `${val(m[1])} ${m[2]}` : val(s); };
// lo de la parte de esta página (scripts/partes/deportes.js), después de correrla: sus notas y los textos de sus gráficos
EN.anotar("deportes", () => {
  const d = R.deportes, topes = TXP.deportes.topesGoleadores();
  // quién queda fuera de las candidatas y por qué (dpc_fuera del resumen): cada motivo, por "valores"
  const fuera = lista(Object.entries(d.dpc_fuera).map(([q, m]) => `${q} (${val(m)})`));
  EN.notas({
    "temp-tabla-nota": `The table adds up each club's points in the group stages of the ${d.lpf_anio} Apertura and Clausura tournaments (three for a win and one for a ` +
      `draw), without the knockout stages. These are the annual standings of the Argentine Football Association (AFA). Since ${d.tit_anual_ini}, the club at the top of ` +
      `them has been awarded the title of league champion. Clubs with the same points, goal difference and goals scored share a position: the rules separate them with other tiebreakers. ` +
      `The results are those published by ESPN, and the standings calculated from them are checked against the ones ESPN publishes for each tournament. The table ` +
      `has the matches played, won, drawn and lost and the goals of the ${n0(d.lpf_clubes)} clubs.`,
    "temp-puntos-nota": `Each line adds up a club's points match by match, in the order it played them, in the group stages of both tournaments. The axis counts ` +
      `the matches played by each club and not the tournament's matchday number, which ESPN does not publish: a postponed match counts when it is played. ` +
      `The lines show the five clubs with the most points, and the table has all ${n0(d.lpf_clubes)}.`,
    "temp-goleadores-nota": `Each player's goals in all the matches of the ${d.lpf_anio} season, in the group and knockout stages, without own goals or ` +
      `shootout penalties. The goals of a player who changed clubs during the season are added together, with both clubs listed. The chart shows the ` +
      `top ${n0(topes[0])} scorers and anyone tied with the last of them. When that would make more than ${n0(topes[1])}, as at the start of a tournament, it shows only those with more ` +
      `goals than the player in position ${n0(topes[0])}. The table has the ${n0(d.lpf_goleadores)} players who scored at least once. The goals and their scorers are those published ` +
      `by ESPN, and in each match they add up to its score.`,
    "temp-zonas-nota": `A win is worth three points and a draw, one. The clubs are split into two groups, called zonas. Each club plays the others in its group and ` +
      `some matches against clubs in the other group, which also count in its own standings. The top eight in each group, in bold, advance to the round of 16. Clubs ` +
      `with the same points, goal difference and goals scored share a position: the rules separate them with other tiebreakers. Each club's group is the one in the ` +
      `standings ESPN publishes, and the standings calculated from the results are checked against them. The table has both groups, with the matches played, won, ` +
      `drawn and lost, the goals and how far each club got in the knockout stage.`,
    "temp-partidos-nota": `These are the matches of the last day played and the three days before it, in the same tournament: ESPN does not publish the matchday number. The ` +
      `winner is in bold. A drawn knockout match is decided by a penalty shootout, shown below the score, and those penalties do not count as goals. The CSV has ` +
      `the ${n0(d.lpf_jugados)} matches played in the ${d.lpf_anio} season, with their tournament, stage, group (or whether they were between groups) and how they ended: ` +
      `in regulation time, in extra time or in a penalty shootout.`,
    "hc-duelo-nota": `It counts every first-division match since ${d.hc_ini}: those of each season's championship, with its tiebreaking playoffs and finals, the qualifying ` +
      `playoffs known as liguillas, the promotion and relegation playoffs, the 1967 and 1968 tournaments known as promocionales, the 1936 Copa de Honor and Copa de Oro and the Copa de la ` +
      `Liga Profesional (${n0(d.hc_comp.copa_liga)} matches), which the all-time table of the Argentine Football Association (AFA) does not count. Matches awarded to one of the clubs by ` +
      `a ruling (${n0(d.hc_tipos.adjudicado)}) count with that result and with the goals scored on the field, and abandoned matches ` +
      `(${n0(d.hc_tipos.suspendido)}) count as they stood. The 1934 merger of Atlanta and Argentinos Juniors counts for Argentinos Juniors. ${n0(d.hc_sin_fecha)} ` +
      `matches have no date in the source and are placed in the order of their season. The matches come from the season pages of the RSSSF, a soccer statistics ` +
      `foundation, transcribed one by one (the most recent ones, which the RSSSF has not added yet, are missing), and are checked against the standings on those pages and the ` +
      `RSSSF's all-time table: the differences, almost all from the amateur era, come from matches that are missing in the source or listed with another ` +
      `result. Hover over the line or drag your finger along it to see each match. The table has the matches between the two clubs shown.`,
    "hc-series-nota": `The classic rivalries, or clásicos, are 10 between clubs from the same city or neighboring districts, and the most-played series are the ` +
      `${n0(d.hc_series)} pairs of clubs with the most first-division matches. A rivalry is closer the smaller the difference between the matches won by each ` +
      `club, as a share of those played. In each bar, the matches won by the club with more wins are on the left, the draws in the middle and the other ` +
      `club's wins on the right: the marks above and below the bar show the halfway point. It counts the same matches as “Which of two soccer clubs has won ` +
      `more of their matches?” Select a bar to see that series. The CSV has the ${n0(d.hc_pares)} pairs of clubs that have met in the first division.`,
    "olim-medallas-nota": `Medals in team events count once, as in the official medal tables. Before ${d.olim_ini_oficial}, when the Argentine Olympic Committee did not exist yet, ` +
      `three Argentine athletes competed on their own, one at each Games: Olympedia counts them as Argentine participation, so the series starts in ` +
      `${d.olim_ini}. Gray flags mark the Games without medals. The equestrian Games of Stockholm, held separately in 1956 because of Australia's horse quarantine, ` +
      `are added to Melbourne. In 1980, Argentina did not go to Moscow. It has not won medals at the Winter Games.`,
    "olim-deportes-nota": `Each medal counts once, even if a team won it. The table has each medal with its Games, its event, who won it and the team members, as Olympedia ` +
      `names them. It marks with “(did not play)” those who were on the roster and did not play. Select a sport to see each of its medals.`,
    "olim-atletas-nota": `Athletes from Argentina at each Games, as counted by Olympedia. The equestrian Games of Stockholm 1956 are added to Melbourne.`,
    "olim-medallistas-nota": `Unlike in the medal tables, here a team medal counts for each member, as in Olympedia's table of athletes. As in that table, those who were on ` +
      `the roster and did not play are not counted. Some athletes appear under the name they are known by and not the nickname Olympedia uses (Luciana Aymar, not ` +
      `Lucha Aymar). There are ${n0(d.olim_mt_2)} athletes with two medals or more.`,
    "dep-candidatas-nota": `These are the women named in Argentina's sports awards (Olimpia and Konex), in polls and in the awards for the world's best player in each ` +
      `sport. Each figure is included only if its source could be opened and confirms it, and the table has the address of each one. The Olympic medals are those listed by ` +
      `Olympedia, and a team medal counts for each member. Left out are ${fuera}. No figure says who is the best: several awards did not exist when the first of them ` +
      `competed. Select a contender to see her records with their sources.`,
    "mund-instancia-nota": `Each column reaches the last stage the team played, and gray flags mark the World Cups it did not play in. The 1934 tournament ` +
      `began with knockout matches, and in 1974 and 1982 the second round was played in groups. The stage reached at each World Cup comes from FIFA, and the matches and goals, from Mart ` +
      `Jürisoo's database of international results, which is free to use (CC0). Select a World Cup to see its matches, with the goals and who scored them.`,
    "mund-partidos-nota": `As FIFA counts it, a match decided by a penalty shootout is a draw, and the shootout is listed separately in the table. Goals in extra time do count.`,
    "mund-goleadores-nota": `The goals of each match add up to its score. ${n0(d.fut_goles_en_contra)} goals for Argentina were own goals by an opposing player and are not ` +
      `credited to any Argentine. The assists are those recorded by Opta and published by Sporting Life, match by match, starting in ${d.fut_asi_ini}: there is no record before then. ` +
      `An assist is a teammate's last pass before the goal, and a penalty has none. FIFA counts them differently in some matches: in 2006 it credits two to Javier ` +
      `Saviola and none to Gabriel Heinze. There is no table here of the team's top scorers in all its matches, because the database does not have the scorers of every friendly.`,
    "tit-clubes-nota": `It counts first-division championship titles as listed by the Argentine Football Association (AFA) in “Campeones de Primera División”: the championships of the ` +
      `amateur era, from ${d.tit_ini}, those of the two breakaway leagues the AFA recognizes (the Federación Argentina de Football, 1912 through 1914, and the Asociación ` +
      `Amateurs de Football, 1919 through 1926) and those of the professional era, from ${d.tit_pro_ini}. The titles of the Liga Argentina de Football, the first professional ` +
      `league, from 1931 through 1934, are counted in the professional era, and those of the amateur league of those years, in the amateur era. Since ${d.tit_anual_ini} ` +
      `it also counts the champion of the annual standings. National cups such as the Copa de la Liga Profesional, the Copa Argentina, the Supercopas and the Trofeo ` +
      `de Campeones do not count: the AFA lists them separately, so tallies that include them give more titles. Alumni's titles include those ` +
      `it won as English High School. The chart shows the clubs with three titles or more, and the table, the ${n0(d.tit_clubes)} that have been champions.`,
    "tit-historia-nota": `Each line adds up a club's titles year by year. They are the five clubs with the most titles and ${d.tit_ant}, which spent the most years alone in ` +
      `first place before ${d.tit_lider}. There was no championship in 1892. The Argentine Football Association (AFA) credits the ${d.tit_ini} title to Saint Andrew's alone, and the RSSSF, a soccer ` +
      `statistics foundation, lists it as shared with Caledonians: here it is counted as the AFA does. Hover over the chart or drag your finger along it to see how many titles each club had that year.`,
    "tit-decadas-nota": `Each decade runs from a year ending in zero to the one ending in nine, and the last one runs through ${d.tit_ult}. Some years had two champions or more: those of the ` +
      `breakaway leagues and the official one, from 1912 through 1914 and from 1919 through 1926, those of the Liga Argentina de Football and the amateur league, from ` +
      `1931 through 1934, the three cups of 1936 and, since 1967, the years with two championships or more (the Metropolitano and the Nacional, then the Apertura and ` +
      `the Clausura and other formats). That is why some decades have more titles than years. The five clubs with the most titles are ${lista(d.tit_cinco)}. The list of the Argentine Football Association (AFA) is checked ` +
      `year by year against that of the RSSSF (Osvaldo José Gorgazzi and Héctor Villa Martínez), and each title in the table has its source: the Liga Profesional de ` +
      `Fútbol, for the latest tournament, if the RSSSF has not added it yet. The table has the champions of each decade.`,
    "sel-rivales-nota": `The matches of the senior men's team recorded in Mart Jürisoo's database of international results, including the cups of the early decades, ` +
      `such as the Lipton and the Newton, and the soccer tournament of the 1928 Olympics, which the senior team played. Other sources, such as the Argentine Football Association (AFA), count some ` +
      `matches differently. A match decided by a penalty shootout is a draw. The Soviet Union and West Germany keep the names they had at the time. Choose a tournament to ` +
      `count only its matches, and select an opponent to see the latest ones.`,
  });
  const es = TXP.deportes, porVal = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v && val(v)]));
  const L = {
    oro: "Gold", plata: "Silver", bronce: "Bronze", varones: "Men", mujeres: "Women", atletas: "in all",
    periodo: x => `${val(x.sede)} ${x.anio}`,
    ganados: "Won", empatados: "Drawn", perdidos: "Lost", partidos: "in all", deJugada: "Open play", dePenal: "Penalty",
    noFue: porVal(es.noFue), instancia: x => val(x.instancia_texto),
    profesional: "Professional era", amateur: "Amateur era", disidente: "Breakaway leagues", titulos: "titles", decada: p => EN.per(p),
    deLosCinco: "The five clubs with the most titles", deLosDemas: "All other clubs",
    tituloEntre: x => `<br>First title: ${x.primero}<br>Latest: ${x.ultimo}`,
    apertura: "Apertura tournament", clausura: "Clausura tournament",
    tablaTip: x => (x.club !== x.territorio ? `<br>${x.club}` : "") + `<br>${partidos(x.jugados)}: ${n0(x.ganados)} won, ${n0(x.empatados)} drawn and ${n0(x.perdidos)} lost` +
      `<br>Goals: ${n0(x.goles_favor)} for and ${n0(x.goles_contra)} against`,
    goleadorTip: x => `<br>${lista(x.club.split(" · "))}`,
    topesGoleadores: es.topesGoleadores,
    clubCorto: es.clubCorto,  // los nombres de los clubes no cambian
    deGanados: "From wins", deEmpates: "From draws", campeon: "champion",
    zonaTip: x => (x.club !== x.territorio ? `<br>${x.club}` : "") + `<br>Position ${x.puesto} in Group ${x.zona}<br>` +
      `${partidos(x.jugados)}: ${n0(x.ganados)} won, ${n0(x.empatados)} drawn and ${n0(x.perdidos)} lost` +
      `<br>Goals: ${n0(x.goles_favor)} for and ${n0(x.goles_contra)} against` +
      (x.hasta_donde_llego === "campeón" ? "<br>Tournament champion" : x.hasta_donde_llego ? `<br>Reached the ${min(val(x.hasta_donde_llego))}` : ""),
    diaPartidos: (fecha, fase) => {
      const f = new Date(`${fecha}T12:00:00`);
      return `${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][f.getDay()]}, ${EN.mes(f.getMonth() + 1)} ${f.getDate()}` +
        (fase !== "fase regular" ? ` · ${Mayus(val(fase))}` : "");
    },
    penales: (a, b) => `Penalties: ${a}–${b}`, conAlargue: "After extra time", empate: "Draw", gano: e => `${e} won`,
    v: s => /\p{L}/u.test(s) ? val(s) : s, pais: val, sede: val, deporte: val, fase: f => Mayus(val(f)),
    deportesJuntos: s => s.split(" · ").map(val).join(" · "),
    deportesLista: s => Mayus(lista(s.split(" · ").map(deporteMin))),
    persona: n => n.replace(/ \(no jugó\)$/, " (did not play)"),
    y: (a, b) => `${a} and ${b}`,
    entre: (a, b) => a === b ? `in ${a}` : `${a}–${b}`,
    aniosDe: (a, b) => a === b ? a : `${a}–${b}`,
    aniosJuntos: xs => xs.join(", "),
    fecha: (f, conAnio) => `${EN.f.mesCorto(+f.slice(5, 7))} ${+f.slice(8)}${conAnio ? `, ${f.slice(0, 4)}` : ""}`,
    penalesTabla: (a, b) => `${a}-${b}`,
    // el historial entre clubes
    hcComp: porVal(es.hcComp), hcTipo: porVal(es.hcTipo), hcTipoTabla: porVal(es.hcTipoTabla),
    historial,
    hcEnPrimera: (a, b) => a === b ? `First division, ${a}` : `First division, ${a}–${b}`,
    hcPartidos: "First-division matches", hcEmpates: "Draws", hcParte: p => `${p} of the matches`, hcA: " to ",
    hcMas: (c, n) => `${c} scored ${n0(n)} more`, hcMismos: "Both scored the same number",
    hcEmpatados: "Tied",
    hcVentaja: (c, n, anio) => `Largest lead for ${c}: ${n0(n)}, in ${anio}`,
    hcSaldo: (c, n) => c ? `${c} leads by ${n0(n)}` : "Series tied",
    hcNunca: (a, b) => `${a} and ${b} have never played each other in the first division.`,
    hcQuien: "Which club leads the series?",
    hcQuienSub: (a, b, desde) => `Matches won by ${a} minus those won by ${b}, added up match by match since ${desde}`,
    hcAdelante: c => `${c} leads`,
    hcUltimos: "What were the latest results?", hcUltimosSub: "First-division matches, most recent at the top",
    hcIzq: "Won by the club on the left", hcDer: "Won by the club on the right",
    hcDesde: x => `${partidos(x.pj)} since ${x.desde}`,
    hcCuenta: x => `${x.izq} won ${n0(x.gi)}, ${x.der} won ${n0(x.gd)} and ${x.e === 1 ? "1 was a draw" : `${n0(x.e)} were draws`}`,
    hcVer: x => `Show the series between ${x.izq} and ${x.der}: ${L.hcDesde(x)}, ${L.hcCuenta(x)}`,
    hcToca: "Select to see their series",
    detalleLista: "Details of the item selected in the list", detalleEdicion: "Details of the selected tournament or Games",
    // los Mundiales
    minuto: (m, penal) => `${m}'${penal ? " (penalty)" : ""}`,
    enContraDe: n => `${n}, own goal`,
    resultado: p => `${Mayus(val(p.resultado))}${p.penales ? `, and ${min(val(p.penales))} on penalties` : ""}`,
    goleadores: x => { const q = x.goleador.split(" · "); return `Top scorer${q.length > 1 ? "s" : ""}: ${lista(q)}, ${goles(x.goles_goleador)}${q.length > 1 ? " each" : ""}`; },
    partidosTit: "Matches", golesFavor: "Goals for", golesContra: "Goals against", goles: "Goals", asistencias: "Assists",
    niveles: [[1, "First round"], [2, "Round of 16"], [3, "Second round"], [4, "Quarterfinals"], [6, "Final"], [7, "Champion"]],
    jugadorSub: (asis, xs) => `${asis ? "Assists" : "Goals"} at the ${anios(xs)} World Cup${xs.length > 1 ? "s" : ""}`,
    sinRegistro: anio => `No record before ${anio}`,
    golDe: n => `Goal by ${n}`, asistenciaDe: n => `Assist by ${n}`,
    kpisAsis: (ed, asis, jugadores, sin, no) => [["Assists", n0(asis), ed === "todos" ? `From ${d.fut_asi_ini} through ${d.fut_mund_ult}` : `In ${ed}`],
      ["Players", n0(jugadores), "With at least one"], ["Goals without an assist", n0(sin), "From open play, none recorded"],
      ["Penalties and own goals", n0(no), "They have no assist"]],
    kpisGoles: (ed, gs, jugadores, penal, contra) => [["Goals for Argentina", n0(gs), ed === "todos" ? `From ${d.fut_mund_ini} through ${d.fut_mund_ult}` : `In ${ed}`],
      ["Players", n0(jugadores), "With at least one"], ["Penalties", n0(penal), "Without shootouts"], ["Own goals", n0(contra), "By an opposing player"]],
    claveAsis: () => `assists by ${d.fut_asi_1}, the most by any Argentine player since ${d.fut_asi_ini}`,
    mundGrupo: "World Cups, from first to last",
    mundKpis: (ganadas, perdidas) => [["World Cups played", n0(d.fut_jugados), `Of the ${n0(d.fut_mundiales)} held`],
      ["Finals played", n0(ganadas + perdidas), `Won ${n0(ganadas)} and lost ${n0(perdidas)}`],
      ["Matches", n0(d.fut_pj), `From ${d.fut_mund_ini} through ${d.fut_mund_ult}`], ["Goals for", n0(d.fut_gf), `And ${n0(d.fut_gc)} against`]],
    goleadorEtq: (x, asis) => `${x.nombre}: ${asis ? pl(x.n, "assist", "assists") : goles(x.n)}${x.penal ? `, ${n0(x.penal)} from penalties` : ""}`,
    verJugadores: n => `Show all ${n0(n)} players`,
    sinAsis: "No assist is recorded for any of Argentina's goals at that World Cup.", sinGoles: "Argentina did not score at that World Cup.",
    enMundiales: xs => xs.length > 1 ? `At ${n0(xs.length)} World Cups` : `${xs[0]} World Cup`,
    // los rivales
    rivalSub: x => `${partidos(x.partidos)}, ${L.entre(x.primero, x.ultimo)}`,
    difGol: "Goal difference",
    ultimosPartidos: n => n > 5 ? "The last five matches" : n > 1 ? "The matches" : "The match",
    sinPartidos: "There are no matches in that tournament.", verRivales: n => `Show all ${n0(n)} opponents`,
    rivalEtq: x => `${val(x.rival)}: ${partidos(x.partidos)}, ${n0(x.ganados)} won, ${n0(x.empatados)} drawn and ${n0(x.perdidos)} lost`,
    ganoN: n => `Won ${n0(n)}`,
    // los Juegos Olímpicos ("Heavyweight, men"). El individual del tenis es "Singles"
    prueba: r => Mayus([r.prueba !== r.deporte ? pruebaEn(r) : "", {"Hombres": "men", "Mujeres": "women", "Mixto": "mixed"}[r.categoria]].filter(Boolean).join(", ") || val(r.deporte)),
    plantel: n => `Roster of ${n0(n)}`,
    medallaDe: m => `${Mayus(val(m))} medal. `,
    cuentaMedallas: cuenta,
    medallasSub: (n, c) => `${pl(n, "medal", "medals")}: ${c}`,
    sinMedallas: "No medals", sinMedallasElegido: "No medals for this selection", sinMedallasMin: "no medals",
    atletasTit: "Athletes",
    olimGrupo: "Olympic Games, from first to last",
    olimEn: dep => dep === "todos" ? "In all sports" : `In ${deporteMin(dep)}`,
    olimKpi: (dep, n, participo) => dep === "todos" ? ["Sports with a medal", n0(n), `From ${d.olim_ini} through ${d.olim_ult}`]
      : ["Games with a medal", n0(n), `Of the ${n0(participo)} it took part in`],
    mtEtq: (x, ms) => `${x.deportista}, ${lista(x.deportes.split(" · ").map(deporteMin))}: ${pl(x.medallas, "medal", "medals")}, ${lista(ms.map(m => `${medallaMin(m.m)} in ${m.anio}`))}`,
    mtVacio: "No one has won two medals or more in that sport.", verDeportistas: n => `Show all ${n0(n)} athletes`,
    deporteSub: (x, c) => `${pl(x.medallas, "medal", "medals")}, ${L.entre(x.primera, x.ultima)}: ${c}`,
    deporteEtq: (x, c) => `${val(x.deporte)}: ${pl(x.medallas, "medal", "medals")}, ${c}`,
    verDeportes: n => `Show all ${n0(n)} sports`,
    // las candidatas (destacada es "medida: valor", y cada parte está en "valores")
    dpcDeporte: x => `${val(x.deporte)}, ${x.desde}–${x.hasta}`,
    dpcEtq: x => { const i = x.destacada.indexOf(": "); return `${x.deportista}, ${deporteMin(x.deporte)}, ${x.desde} through ${x.hasta}. ${val(x.destacada.slice(0, i))}: ${L.v(x.destacada.slice(i + 2))}`; },
    dpcVacio: "There are no contenders.", verCandidatas: n => `Show all ${n0(n)} contenders`,
    medallasOlimpicas: "Olympic medals", fuente: "Source: ",
  };
  EN.textos("deportes", L);
  // la prueba de cada medalla en "Ver tabla": lo mismo que en su tarjeta
  CELDA_PROPIA["f-olimpicos-deportes"].prueba = (t, r) => esc(pruebaEn({...r, prueba: t}));
});
const pruebaEn = r => r.prueba === "Individual" && r.deporte === "Tenis" ? "Singles" : val(r.prueba);
})();
