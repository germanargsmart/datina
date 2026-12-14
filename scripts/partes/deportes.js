// Parte de datina.js que usa solo deportes.html (Deportes): los gráficos y las notas de sus fichas, desde el 12 de diciembre de 2026 (pedido
// del autor: una sección de deportes, que empieza por los Juegos Olímpicos). Como las demás partes (plan técnico, fase 5), acá solo se
// anota: datina.js la corre con parte("deportes") después de todos los gráficos del núcleo. Las interpretaciones (TX) quedan en datina.js,
// porque la lupa las lee en todas las páginas. Las tablas salen de scripts/olimpicos_historia.py (Olympedia) y, desde el 13 de diciembre
// de 2026, de scripts/futbol_seleccion.py (la Selección y los Mundiales), de scripts/futbol_titulos.py (los títulos de Primera de cada club, con
// el criterio de la AFA) y de scripts/futbol_lpf.py (la temporada de la Liga Profesional, de la API de ESPN), por 02_procesar.py. Las del
// fútbol y la de los deportistas con más medallas son diferidas (DIFERIDAS en 03): se bajan al dibujar su ficha.
window.DATINA_PARTES = window.DATINA_PARTES || {};
window.DATINA_PARTES["deportes"] = () => {
// los textos de los gráficos de esta página (si la página pasa al inglés, scripts/en/partes/deportes.js los reemplaza con las mismas claves)
const L = TXP.deportes = {
  oro: "Oro", plata: "Plata", bronce: "Bronce", varones: "Varones", mujeres: "Mujeres", medallas: "medallas", atletas: "atletas",
  periodo: d => `${d.sede} ${d.anio}`,
  entre: d => d.primera === d.ultima ? `<br>En ${d.primera}` : `<br>De ${d.primera} a ${d.ultima}`,
  ganados: "Ganados", empatados: "Empatados", perdidos: "Perdidos", partidos: "partidos", deJugada: "De jugada", dePenal: "De penal",
  medallaEn: (m, sede, anio, dep) => `${{oro: "Oro", plata: "Plata", bronce: "Bronce"}[m]} en ${sede} ${anio}, ${inicialMin(dep)}`,
  noFue: {no_participo: "No participó", no_clasifico: "No clasificó"},
  instancia: d => d.instancia_texto,
  resumenEd: d => `${n0(d.partidos)} ${d.partidos === 1 ? "partido" : "partidos"}: ${n0(d.ganados)} ${d.ganados === 1 ? "ganado" : "ganados"}, ` +
    `${n0(d.empatados)} ${d.empatados === 1 ? "empatado" : "empatados"} ${yE(`${n0(d.perdidos)} ${d.perdidos === 1 ? "perdido" : "perdidos"}`)}` +
    (d.penales_ganados + d.penales_perdidos ? `<br>Por penales: ${n0(d.penales_ganados)} ${d.penales_ganados === 1 ? "ganado" : "ganados"} y ` +
      `${n0(d.penales_perdidos)} ${d.penales_perdidos === 1 ? "perdido" : "perdidos"}` : ""),
  goleadorEd: d => d.goleador ? `<br>${d.goleador.includes(" · ") ? "Goleadores" : "Goleador"}: ${lista(d.goleador.split(" · "))}, ` +
    `${n0(d.goles_goleador)} ${d.goles_goleador === 1 ? "gol" : "goles"}` : "",
  ediciones: d => `<br>${d.mundiales === 1 ? "En el Mundial de" : "En los Mundiales de"} ${lista(d.ediciones.split(" · "))}`,
  rival: d => `<br>${n0(d.goles_favor)} goles a favor y ${n0(d.goles_contra)} en contra<br>De ${d.primero} a ${d.ultimo}`,
  profesional: "Profesionalismo", amateur: "Era amateur", disidente: "Ligas disidentes", titulos: "títulos",
  deLosCinco: "De los cinco clubes con más títulos", deLosDemas: "De los demás clubes",
  tituloEntre: d => `<br>Primer título: ${d.primero}<br>Último: ${d.ultimo}`,
  apertura: "Torneo Apertura", clausura: "Torneo Clausura",
  tablaTip: d => (d.club !== d.territorio ? `<br>${d.club}` : "") + `<br>${n0(d.jugados)} ${d.jugados === 1 ? "partido" : "partidos"}: ${n0(d.ganados)} ${d.ganados === 1 ? "ganado" : "ganados"}, ` +
    `${n0(d.empatados)} ${d.empatados === 1 ? "empatado" : "empatados"} ${yE(`${n0(d.perdidos)} ${d.perdidos === 1 ? "perdido" : "perdidos"}`)}` +
    `<br>Goles: ${n0(d.goles_favor)} a favor y ${n0(d.goles_contra)} en contra`,
  goleadorTip: d => `<br>${lista(d.club.split(" · "))}`,
  // el nombre corto al final de cada línea, donde entra poco (la lectura de arriba lleva el nombre completo)
  // (y, desde el 13 de diciembre de 2026, el de cada equipo en los gráficos de la temporada, donde van los 30. Las tablas llevan el completo)
  clubCorto: c => ({"River Plate": "River", "Boca Juniors": "Boca", "Racing Club": "Racing", "Argentinos Juniors": "Argentinos",
    "Atlético Tucumán": "Atl. Tucumán", "Barracas Central": "Barracas", "Belgrano de Córdoba": "Belgrano",
    "Central Córdoba de Santiago del Estero": "Central Córdoba", "Defensa y Justicia": "Defensa", "Deportivo Riestra": "Riestra",
    "Estudiantes de La Plata": "Estudiantes", "Estudiantes de Río Cuarto": "Estudiantes RC", "Gimnasia y Esgrima de Mendoza": "Gimnasia (M)",
    "Gimnasia y Esgrima La Plata": "Gimnasia LP", "Independiente Rivadavia": "Ind. Rivadavia", "Newell's Old Boys": "Newell's",
    "San Martín de San Juan": "San Martín SJ", "Sarmiento de Junín": "Sarmiento", "Talleres de Córdoba": "Talleres",
    "Unión de Santa Fe": "Unión", "Vélez Sarsfield": "Vélez"})[c] || c,
  // el último torneo por zona y los últimos partidos (14 de diciembre de 2026)
  deGanados: "De partidos ganados", deEmpates: "De empates", campeon: "campeón",
  zonaTip: d => (d.club !== d.territorio ? `<br>${d.club}` : "") + `<br>Puesto ${d.puesto} de la Zona ${d.zona}<br>` +
    `${n0(d.jugados)} ${d.jugados === 1 ? "partido" : "partidos"}: ${n0(d.ganados)} ${d.ganados === 1 ? "ganado" : "ganados"}, ` +
    `${n0(d.empatados)} ${d.empatados === 1 ? "empatado" : "empatados"} ${yE(`${n0(d.perdidos)} ${d.perdidos === 1 ? "perdido" : "perdidos"}`)}` +
    `<br>Goles: ${n0(d.goles_favor)} a favor y ${n0(d.goles_contra)} en contra` +
    (d.hasta_donde_llego === "campeón" ? "<br>Campeón del torneo" : d.hasta_donde_llego ? `<br>Llegó a ${d.hasta_donde_llego === "final" ? "la final" : d.hasta_donde_llego === "semifinal" ? "la semifinal" : d.hasta_donde_llego}` : ""),
  // "Sábado 12 de diciembre", y la fase si no es la regular ("Final")
  diaPartidos: (fecha, fase) => {
    const f = new Date(`${fecha}T12:00:00`);
    return `${mayus(["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"][f.getDay()])} ${f.getDate()} de ` +
      `${MESES[f.getMonth()]}${fase !== "fase regular" ? ` · ${mayus(fase)}` : ""}`;
  },
  penales: (a, b) => `Penales: ${a} a ${b}`,
  conAlargue: "Con alargue", empate: "Empate", gano: e => `Ganó ${e}`,
};
// la temporada de la Liga Profesional: los cinco equipos con más puntos en las líneas, y los diez goleadores (con los que empatan con el
// décimo). Al comienzo de un torneo, cuando los empatados con el décimo hacen pasar el gráfico de quince barras, solo los que hicieron más
// goles que el décimo. Van antes de las notas, que las usan
const TEMP_LINEAS = 5, TEMP_GOLEADORES = 10, TEMP_GOLEADORES_MAX = 15;
textosParte({
  "temp-tabla-nota": `La tabla suma los puntos de cada equipo en la fase regular del Torneo Apertura y del Torneo Clausura de ` +
    `${dpt.lpf_anio} (tres por partido ganado y uno por empatado), sin las eliminatorias. Es la tabla anual de la AFA, que desde ` +
    `${dpt.tit_anual_ini} da el título de campeón de liga. Los equipos con los mismos puntos, la misma diferencia de gol y los mismos goles a ` +
    `favor comparten el puesto: el reglamento los desempata con otros criterios. Los resultados son los que publica ESPN, y la tabla que ` +
    `se calcula con ellos se compara con la que publica ESPN de cada torneo. La tabla tiene los partidos jugados, ganados, empatados y ` +
    `perdidos y los goles de los ${n0(dpt.lpf_clubes)} equipos.`,
  "temp-puntos-nota": `Cada línea suma los puntos de un equipo partido a partido, en el orden en que los jugó, en la fase regular de los ` +
    `dos torneos. El eje cuenta los partidos jugados por cada equipo y no el número de fecha del torneo, que ESPN no publica: ` +
    `un partido postergado se cuenta cuando se juega. Las líneas son las de los cinco equipos con más puntos, y la tabla tiene a los ${n0(dpt.lpf_clubes)}.`,
  "temp-goleadores-nota": `Los goles de cada jugador en todos los partidos de la temporada ${dpt.lpf_anio}, de la fase regular y de las ` +
    `eliminatorias, sin los goles en contra ni los penales de las definiciones. Los de un jugador que cambió de club en la temporada se ` +
    `suman, con sus clubes. El gráfico muestra a los ${n0(TEMP_GOLEADORES)} que más goles hicieron, con los que empatan con el último. Cuando con ` +
    `ellos pasan de ${n0(TEMP_GOLEADORES_MAX)}, como al comienzo de un torneo, muestra solo a los que hicieron más goles que el décimo. La tabla tiene ` +
    `a los ${n0(dpt.lpf_goleadores)} jugadores que hicieron al menos un gol. Los goles con su autor son los que publica ESPN, y los de cada ` +
    `partido suman su resultado.`,
  // el último torneo por zona y los últimos partidos (14 de diciembre de 2026)
  "temp-zonas-nota": `Una victoria da tres puntos y un empate, uno. Cada equipo juega contra los de su zona y algunos partidos contra ` +
    `equipos de la otra, que también suman en la tabla de su zona. Pasan a octavos de final los ocho primeros de cada zona, que van en ` +
    `negrita. Los equipos con los mismos puntos, la misma diferencia de gol y los mismos goles a favor comparten el puesto: el reglamento ` +
    `los desempata con otros criterios. La zona de cada equipo es la de la tabla que publica ESPN, y la tabla que se calcula con los ` +
    `resultados se compara con la suya. La tabla tiene las dos zonas, con los partidos jugados, ganados, empatados y perdidos, los goles y ` +
    `hasta dónde llegó cada equipo en las eliminatorias.`,
  "temp-partidos-nota": `Son los partidos del último día que se jugó y de los tres anteriores, del mismo torneo: ESPN no publica el número ` +
    `de fecha. En negrita, el que ganó. Un partido de las eliminatorias empatado se define por penales, que van debajo del resultado y no ` +
    `cuentan como goles. El CSV tiene los ${n0(dpt.lpf_jugados)} partidos jugados de la temporada ${dpt.lpf_anio}, con su torneo, su fase, ` +
    `su zona (o si fue interzonal) y cómo terminó: en el tiempo reglamentario, en el alargue o por penales.`,
  "olim-medallas-nota": `Las medallas de los deportes por equipos cuentan una vez, como en los medalleros. Antes de ${dpt.olim_ini_oficial}, cuando todavía no existía el Comité Olímpico Argentino, tres atletas argentinos compitieron por su cuenta, uno en cada edición: Olympedia los cuenta como participaciones de la Argentina, y por eso la serie empieza en ${dpt.olim_ini}. Los Juegos ecuestres de Estocolmo, que en 1956 se hicieron aparte por la cuarentena de caballos de Australia, se suman a Melbourne. En 1980 la Argentina no fue a Moscú. En los Juegos de invierno no ganó medallas.`,
  "olim-deportes-nota": `Cada medalla cuenta una vez, aunque la gane un equipo. La tabla tiene cada medalla con su edición, su prueba, quién la ganó y los integrantes de los equipos, como los nombra Olympedia, que marca con "(no jugó)" a quienes estaban en el plantel y no jugaron. Al tocar o pasar sobre una barra se ven el primer y el último año con medalla en ese deporte.`,
  "olim-atletas-nota": `Atletas de la Argentina en cada edición, como los cuenta Olympedia. Los Juegos ecuestres de Estocolmo 1956 se suman a Melbourne.`,
  "olim-medallistas-nota": `A diferencia del medallero, acá una medalla de equipo cuenta para cada integrante, como en la tabla de deportistas de Olympedia. ` +
    `Como en esa tabla, no cuentan quienes estaban en el plantel y no jugaron. Algunas deportistas van con el nombre con el que se las conoce y no ` +
    `con el apodo que usa Olympedia (Luciana Aymar y no Lucha Aymar). La tabla tiene a los ${n0(dpt.olim_mt_2)} deportistas con dos medallas o más.`,
  "mund-instancia-nota": `Cada barra llega hasta la última instancia que jugó la Selección. En 1934 el torneo empezó con partidos de eliminación directa, ` +
    `y en 1974 y 1982 la segunda fase se jugó en grupos. La instancia de cada Mundial sale de la FIFA, y los partidos y los goles, de la base de ` +
    `resultados internacionales de Mart Jürisoo, de uso libre (CC0). Al tocar o pasar sobre una barra se ven los partidos y el goleador de ese Mundial.`,
  "mund-partidos-nota": `Como lo cuenta la FIFA, un partido que se definió por penales es un empate, y la definición va aparte, en la tabla. Los goles ` +
    `del alargue sí cuentan.`,
  "mund-goleadores-nota": `Los goleadores con cuatro goles o más. Los goles de cada partido suman su resultado. ${n0(dpt.fut_goles_en_contra)} goles a favor ` +
    `de la Argentina fueron en contra, de un jugador rival, y no son de ningún argentino. La base tiene a todos los goleadores de los Mundiales, pero no ` +
    `a los de todos los amistosos: por eso no hay acá una tabla de goleadores de la Selección en todos sus partidos. La tabla tiene a los ` +
    `${n0(dpt.fut_goleadores)} argentinos que hicieron goles en un Mundial.`,
  // los títulos de Primera de cada club (13 de diciembre de 2026, tercer PR de Deportes): qué cuenta la AFA y qué no
  "tit-clubes-nota": `Cuenta los títulos de campeón de Primera División como los lista la AFA en «Campeones de Primera División»: los ` +
    `campeonatos de la era amateur, desde ${dpt.tit_ini}, los de las dos ligas disidentes que la AFA reconoce (la Federación Argentina de ` +
    `Football, de 1912 a 1914, y la Asociación Amateurs de Football, de 1919 a 1926) y los del profesionalismo, desde ${dpt.tit_pro_ini}. Los ` +
    `de la Liga Argentina de Football, la primera liga profesional, de 1931 a 1934, van con el profesionalismo, y los de la liga amateur de esos ` +
    `años, con la era amateur. Desde ${dpt.tit_anual_ini} ` +
    `cuenta también el campeón de la tabla anual. Las copas nacionales, como la Copa de la Liga Profesional, la Copa Argentina, las ` +
    `Supercopas y el Trofeo de Campeones, no cuentan: la AFA las lista aparte, y por eso los conteos que las suman dan más títulos. Los ` +
    `títulos de Alumni incluyen los de cuando se llamaba English High School. El gráfico muestra a los clubes con tres títulos o más, y la ` +
    `tabla, a los ${n0(dpt.tit_clubes)} que fueron campeones.`,
  "tit-historia-nota": `Cada línea suma los títulos de un club año a año. Son los cinco clubes con más títulos ${yE(dpt.tit_ant)}, el que ` +
    `estuvo más años solo en el primer puesto antes que ${dpt.tit_lider}. En 1892 no hubo campeonato. La AFA da el de ${dpt.tit_ini} solo a ` +
    `Saint Andrew's, y la RSSSF lo anota compartido con Caledonians: acá cuenta como lo cuenta la AFA. Al pasar el mouse o deslizar el dedo ` +
    `se ve cuántos tenía cada club ese año.`,
  "tit-decadas-nota": `Cada década va de un año terminado en cero al terminado en nueve, y la última llega hasta ${dpt.tit_ult}. Hubo años con ` +
    `dos campeones o más: los de las ligas disidentes y la oficial, de 1912 a 1914 y de 1919 a 1926, los de la Liga Argentina de Football y ` +
    `la liga amateur, de 1931 a 1934, las tres copas de 1936 y, desde 1967, los años con dos campeonatos o más (el Metropolitano y el ` +
    `Nacional, después el Apertura y el Clausura y otros formatos). Por eso hay décadas con más títulos que años. Los cinco clubes con más títulos son ${lista(dpt.tit_cinco)}. La lista de la AFA se compara año por ` +
    `año con la de la RSSSF (Osvaldo José Gorgazzi y Héctor Villa Martínez), y cada título de la tabla lleva su fuente: la Liga Profesional ` +
    `de Fútbol, para el último torneo, si la RSSSF todavía no lo sumó. La tabla tiene los campeones de cada década.`,
  "sel-rivales-nota": `Los partidos de la Selección mayor masculina que registra la base de resultados internacionales de Mart Jürisoo, con las copas de las ` +
    `primeras décadas, como la Lipton y la Newton, y el fútbol de los Juegos Olímpicos de 1928, que jugó el seleccionado mayor. Otras fuentes, como la ` +
    `AFA, cuentan algunos partidos de otra manera. Un partido definido por penales es un empate. La Unión Soviética y la Alemania Federal van con su ` +
    `nombre de entonces. El gráfico muestra los diez rivales que más enfrentó, y la tabla, los ${n0(dpt.fut_rivales)}.`,
});
const OLIM_COLORES = () => [{k: "oro", lab: L.oro, c: css("--sol"), texto: css("--ink")}, {k: "plata", lab: L.plata, c: css("--plata"), texto: css("--ink")},
  {k: "bronce", lab: L.bronce, c: css("--bronce"), texto: css("--ink")}];
const olimVerano = () => T.olimpicos_ediciones.filter(r => r.temporada === "verano").map(r => ({...r, periodo: L.periodo(r)}));
// ganados, empatados y perdidos: el celeste fuerte, el celeste y el gris de la plata (sin verde ni rojo: ganar un partido no es un cambio
// bueno indiscutido para todos los que leen)
const FUT_COLORES = () => [{k: "ganados", lab: L.ganados, c: NAR}, {k: "empatados", lab: L.empatados, c: css("--celeste"), texto: css("--ink")},
  {k: "perdidos", lab: L.perdidos, c: css("--plata"), texto: css("--ink")}];
const MEDALLA_COLOR = () => ({oro: css("--sol"), plata: css("--plata"), bronce: css("--bronce")});
// los deportistas del gráfico: los que tienen al menos tres medallas, y los Mundiales con un goleador de al menos cuatro goles
const MEDALLISTAS_MIN = 3, GOLES_MIN = 4, RIVALES_GRAFICO = 10, TITULOS_MIN = 3;
const TEMP_TRAMOS = () => [{k: "puntos_apertura", lab: L.apertura, c: NAR}, {k: "puntos_clausura", lab: L.clausura, c: css("--celeste"), texto: css("--ink")}];
// el último torneo por zona: los puntos de partidos ganados y de empates (14 de diciembre de 2026)
const ZONA_PUNTOS = () => [{k: "de_ganados", lab: L.deGanados, c: NAR}, {k: "de_empates", lab: L.deEmpates, c: css("--celeste"), texto: css("--ink")}];
MED["temp-zonas"] = MED["temp-zonas"] || "A";
// los partidos del último día que se jugó y de los tres anteriores, del último torneo, como los cuenta 02_procesar.py. Gana el que pasó
// de ronda, y en la fase regular el que hizo más goles
const tempUltimos = (t = T.futbol_temporada_partidos) => t.filter(r => r.torneo === dpt.lpf_ut_torneo && String(r.fecha) >= dpt.lpf_ud_desde)
  .map(r => ({...r, ganador: r.pasa || (r.goles_local > r.goles_visitante ? r.local : r.goles_visitante > r.goles_local ? r.visitante : null)}));
// "Ver tabla" de los últimos partidos: los de la ficha (el CSV tiene toda la temporada)
Object.assign(TABLA_PROPIA, {
  "f-temporada-partidos": () => cargarTabla("futbol_temporada_partidos").then(t => tempUltimos(t).map(r => ({día: String(r.fecha), fase: r.fase,
    local: r.local, "goles del local": r.goles_local, "goles del visitante": r.goles_visitante, visitante: r.visitante,
    penales: r.penales_local != null ? `${r.penales_local} a ${r.penales_visitante}` : "", "cómo terminó": r.como_termino}))),
});
// los tramos de los títulos de cada club: el profesionalismo, que reúne a la mayoría, empieza en el cero para comparar mejor
const TIT_TRAMOS = () => [{k: "profesional", lab: L.profesional, c: NAR}, {k: "amateur", lab: L.amateur, c: css("--celeste"), texto: css("--ink")},
  {k: "disidente", lab: L.disidente, c: css("--plata"), texto: css("--ink")}];
// una línea por club, en el orden de la tabla: los dos que más ganaron, más gruesas, y el que estuvo arriba antes, punteada. El nombre va en
// ct si el color de la línea no llega a 4,5 a 1 sobre el blanco
const TIT_LINEAS = () => [{c: NAR, w: 2.6}, {c: FRI, ct: "--sol-texto", w: 2.6}, {c: css("--celeste"), ct: "--azul-hondo", w: 1.8},
  {c: css("--bronce"), ct: "--sol-borde", w: 1.8}, {c: css("--ink"), w: 1.8}, {c: css("--faint"), ct: "--faint-texto", w: 1.8, dash: "5 4"}];
Object.assign(DIB, {
  "olim-medallas": a => {
    leyenda("olim-medallas-ley", OLIM_COLORES());
    columnasApiladas(G("olim-medallas"), {anim: a, data: olimVerano(), claves: OLIM_COLORES(), cadaTick: 3, vf: n0, af: n0, l: 28, unidad: L.medallas});
  },
  "olim-deportes": a => {
    leyenda("olim-deportes-ley", OLIM_COLORES());
    const filas = T.olimpicos_deportes.map(r => ({...r, codigo_indec: r.deporte, territorio: r.deporte}));
    const max = d3.max(filas, r => r.medallas), paso = max > 20 ? 5 : 2;
    apiladasH(G("olim-deportes"), {anim: a, data: filas, claves: OLIM_COLORES(), sinProv: true, recortar: true,
      // los nombres largos ("Ciclismo BMX estilo libre") entran enteros desde 420 píxeles de gráfico: la columna de la ficha mide menos de 520
      izq: () => G("olim-deportes").clientWidth >= 420 ? 192 : 150,
      max, ticks: d3.range(0, max + 1, paso), ejeF: n0, valF: n0, tipF: n0, alFinal: d => n0(d.medallas), tipExtra: L.entre, fuerte: () => false});
  },
  // una fila por deportista: el nombre y el deporte a la izquierda, y una medalla por cada una que ganó, en orden, con su año debajo
  // (pedido del autor del 13 de diciembre de 2026). Los conteos son chicos: un círculo por medalla se lee mejor que una barra
  "olim-medallistas": conTablas("olim-medallistas", ["olimpicos_medallistas"], a => {
    leyenda("olim-medallistas-ley", OLIM_COLORES());
    const el = G("olim-medallistas"); if (!el) return;
    const filas = T.olimpicos_medallistas.filter(r => r.medallas >= MEDALLISTAS_MIN);
    const sedes = Object.fromEntries(T.olimpicos_ediciones.filter(r => r.temporada === "verano").map(r => [r.anio, r.sede]));
    const angosto = el.clientWidth < 520, alto = 50, izq = angosto ? 150 : 210, paso = angosto ? 44 : 52, r = angosto ? 12 : 13;
    const C = lienzo(el, filas.length * alto + 8, {t: 4, r: 4, b: 4, l: 0});
    const col = MEDALLA_COLOR();
    const f = C.g.selectAll("g.f").data(filas).join("g").attr("class", "f").attr("transform", (d, i) => `translate(0,${i * alto})`);
    f.append("text").attr("class", "etq-fuerte").attr("x", 0).attr("y", 18).text(d => d.deportista).each(function() { recortarEtq(this, izq - 12); });
    f.append("text").attr("class", "etq-suave").attr("x", 0).attr("y", 36).text(d => d.deportes);
    f.each(function(d) {
      const anios = d.detalle.split(" · ").map(x => ({anio: +x.slice(0, 4), m: x.slice(5)}));
      const m = d3.select(this).selectAll("g.m").data(anios).join("g").attr("class", "m").attr("transform", (x, i) => `translate(${izq + r + i * paso},0)`);
      const c = m.append("circle").attr("cy", r + 2).attr("r", r).attr("fill", x => col[x.m]).attr("stroke", "var(--bg)").attr("stroke-width", 1.5);
      const t = m.append("text").attr("y", 2 * r + 17).attr("text-anchor", "middle").attr("font-family", "var(--mono)").attr("font-size", 11)
        .attr("fill", "var(--faint-texto)").text(x => x.anio);
      if (a) { c.attr("r", 0).transition().delay(escalon).duration(DUR_G).ease(EASE).attr("r", r); aparecer(t, 100); }
      m.on("pointerenter", (ev, x) => mostrarTip(el, `<b>${d.deportista}</b><br>${L.medallaEn(x.m, sedes[x.anio] || "", x.anio, d.deportes)}`,
        izq + r + anios.indexOf(x) * paso, filas.indexOf(d) * alto + 4)).on("pointerleave", ocultarSiMouse);
    });
  }),
  // una fila por Mundial: hasta dónde llegó la Selección. Campeón en el amarillo del sol y subcampeón en el gris de la plata, como en los
  // podios. Los Mundiales que no jugó van con su motivo, sin barra
  "mund-instancia": conTablas("mund-instancia", ["futbol_mundiales"], a => {
    const el = G("mund-instancia"); if (!el) return;
    const data = T.futbol_mundiales, angosto = el.clientWidth < 520, fila = angosto ? 21 : 23, izq = angosto ? 44 : 200;
    const C = lienzo(el, data.length * fila + 8, {t: 4, r: 8, b: 4, l: izq});
    const {g, iw} = C, maxN = d3.max(data, d => d.nivel);
    const x = d3.scaleLinear().domain([0, maxN]).range([0, Math.max(60, iw - 128)]);
    const y = d3.scaleBand().domain(data.map(d => d.anio)).range([0, data.length * fila]).padding(.24);
    const color = d => d.instancia === "campeon" ? css("--sol") : d.instancia === "final" ? css("--plata") : css("--celeste");
    const f = g.selectAll("g.f").data(data).join("g").attr("class", "f").attr("transform", d => `translate(0,${y(d.anio)})`);
    f.append("text").attr("x", -10).attr("y", y.bandwidth() / 2).attr("dy", ".35em").attr("text-anchor", "end").attr("font-family", "var(--mono)")
      .attr("font-size", 12).attr("fill", "var(--ink)").attr("font-weight", d => d.instancia === "campeon" ? 650 : 400).text(d => d.anio);
    if (!angosto) f.append("text").attr("class", "etq-suave").attr("x", -52).attr("y", y.bandwidth() / 2).attr("dy", ".35em").attr("text-anchor", "end")
      .text(d => d.sede).each(function() { recortarEtq(this, izq - 60); });
    const jugo = f.filter(d => d.nivel > 0);
    const b = jugo.append("rect").attr("height", y.bandwidth()).attr("rx", rBarra(y.bandwidth())).attr("fill", color).attr("width", d => x(d.nivel));
    const t = f.append("text").attr("y", y.bandwidth() / 2).attr("dy", ".35em").attr("font-family", "var(--mono)").attr("font-size", 11.5)
      .attr("x", d => d.nivel > 0 ? x(d.nivel) + 6 : 0).attr("fill", d => d.nivel > 0 ? "var(--ink)" : "var(--faint-texto)")
      .attr("font-weight", d => d.instancia === "campeon" ? 650 : 400).text(d => d.nivel > 0 ? L.instancia(d) : L.noFue[d.instancia]);
    if (a) { b.attr("width", 0).transition().delay(escalon).duration(DUR_G).ease(EASE).attr("width", d => x(d.nivel)); aparecer(t, 150); }
    jugo.append("rect").attr("width", iw).attr("height", y.bandwidth()).attr("fill", "transparent")
      .on("pointerenter", (ev, d) => mostrarTip(el, `<b>${d.sede} ${d.anio}</b><br>${L.instancia(d)}<br>${L.resumenEd(d)}${L.goleadorEd(d)}`,
        izq + x(d.nivel) / 2, y(d.anio) + 4))
      .on("pointerleave", ocultarSiMouse);
  }),
  "mund-partidos": conTablas("mund-partidos", ["futbol_mundiales"], a => {
    leyenda("mund-partidos-ley", FUT_COLORES());
    const data = T.futbol_mundiales.filter(d => d.partidos > 0).map(d => ({...d, periodo: L.periodo(d)}));
    columnasApiladas(G("mund-partidos"), {anim: a, data, claves: FUT_COLORES(), cadaTick: 2, vf: n0, af: n0, l: 28, unidad: L.partidos});
  }),
  "mund-goleadores": conTablas("mund-goleadores", ["futbol_mundiales_goleadores"], a => {
    const claves = [{k: "de_jugada", lab: L.deJugada, c: NAR}, {k: "de_penal", lab: L.dePenal, c: css("--celeste"), texto: css("--ink")}];
    leyenda("mund-goleadores-ley", claves);
    const filas = T.futbol_mundiales_goleadores.filter(r => r.goles >= GOLES_MIN).map(r => ({...r, codigo_indec: r.goleador, territorio: r.goleador}));
    const max = d3.max(filas, r => r.goles);
    apiladasH(G("mund-goleadores"), {anim: a, data: filas, claves, sinProv: true, recortar: true, izq: angosto => angosto ? 128 : 160,
      max, ticks: d3.range(0, max + 1, 5), ejeF: n0, valF: n0, tipF: n0, alFinal: d => n0(d.goles), tipExtra: L.ediciones, fuerte: () => false});
  }),
  "sel-rivales": conTablas("sel-rivales", ["futbol_seleccion_rivales"], a => {
    leyenda("sel-rivales-ley", FUT_COLORES());
    const filas = T.futbol_seleccion_rivales.slice(0, RIVALES_GRAFICO).map(r => ({...r, codigo_indec: r.rival, territorio: r.rival}));
    const max = d3.max(filas, r => r.partidos);
    apiladasH(G("sel-rivales"), {anim: a, data: filas, claves: FUT_COLORES(), sinProv: true, izq: angosto => angosto ? 84 : 110,
      max, ticks: d3.range(0, max + 1, 50), ejeF: n0, valF: n0, tipF: n0, alFinal: d => n0(d.partidos), tipExtra: L.rival, fuerte: () => false});
  }),
  // los títulos de cada club, con sus tramos: el profesionalismo, la era amateur y las ligas disidentes
  "tit-clubes": conTablas("tit-clubes", ["futbol_titulos_clubes"], a => {
    leyenda("tit-clubes-ley", TIT_TRAMOS());
    const filas = T.futbol_titulos_clubes.filter(r => r.total >= TITULOS_MIN).map(r => ({...r, codigo_indec: r.club, territorio: r.club}));
    const max = d3.max(filas, r => r.total);
    // solo el total al final de cada barra: con el valor de cada tramo adentro, las barras de un solo tramo repetían el número. Los tramos
    // de cada club están en el cuadro y en la tabla. "Estudiantes de La Plata" entra entero
    apiladasH(G("tit-clubes"), {anim: a, data: filas, claves: TIT_TRAMOS(), sinProv: true, recortar: true, sinValores: true,
      izq: angosto => angosto ? 152 : 184,
      max, ticks: d3.range(0, max + 1, 10), ejeF: n0, valF: n0, tipF: n0, alFinal: d => n0(d.total), tipExtra: L.tituloEntre, fuerte: () => false});
  }),
  // los títulos de cada club sumados año a año, en escalones: cada escalón es un título
  "tit-historia": conTablas("tit-historia", ["futbol_titulos"], a => {
    const el = G("tit-historia"); if (!el) return;
    const clubes = [...new Set([...dpt.tit_cinco, dpt.tit_ant])], suma = Object.fromEntries(clubes.map(c => [c, 0]));
    const porAnio = d3.group(T.futbol_titulos, r => +r.anio);
    const data = d3.range(dpt.tit_ini, dpt.tit_ult + 1).map(anio => {
      (porAnio.get(anio) || []).forEach(r => { if (r.campeon in suma) suma[r.campeon]++; });
      return {anio, ...Object.fromEntries(clubes.map((c, i) => [`c${i}`, suma[c]]))};
    });
    const estilo = TIT_LINEAS();
    lineas(el, {anim: a, data, x: "anio", escalones: true, vf: n0,
      series: clubes.map((c, i) => ({k: `c${i}`, lab: c, corto: L.clubCorto(c), ...estilo[i % estilo.length]}))});
  }),
  "tit-decadas": conTablas("tit-decadas", ["futbol_titulos_decadas"], a => {
    const claves = [{k: "de_los_cinco", lab: L.deLosCinco, c: NAR}, {k: "de_los_demas", lab: L.deLosDemas, c: css("--celeste"), texto: css("--ink")}];
    leyenda("tit-decadas-ley", claves);
    const data = T.futbol_titulos_decadas.map(r => ({...r, anio: r.decada}));
    columnasApiladas(G("tit-decadas"), {anim: a, data, claves, cadaTick: 1, vf: n0, af: n0, l: 28, unidad: L.titulos});
  }),
  // los últimos partidos, agrupados por día: el local, el resultado y el visitante, con el que ganó en negrita
  "temp-partidos": conTablas("temp-partidos", ["futbol_temporada_partidos"], a => {
    const el = G("temp-partidos"); if (!el) return;
    const filas = [];
    d3.groups(tempUltimos(), r => `${r.fecha}|${r.fase}`).forEach(([, ps]) => {
      filas.push({tipo: "dia", texto: L.diaPartidos(ps[0].fecha, ps[0].fase)});
      ps.forEach(p => filas.push({tipo: "partido", ...p}));
    });
    const ancho = el.clientWidth, centro = ancho / 2, caja = ancho < 520 ? 56 : 64;
    const alto = d => d.tipo === "dia" ? 30 : d.penales_local != null ? 46 : 30;
    const ys = []; let acc = 0; filas.forEach(d => { ys.push(acc); acc += alto(d); });
    const C = lienzo(el, acc + 4, {t: 2, r: 0, b: 2, l: 0});
    const f = C.g.selectAll("g.f").data(filas).join("g").attr("class", "f").attr("transform", (d, i) => `translate(0,${ys[i]})`);
    f.filter(d => d.tipo === "dia").append("text").attr("class", "etq-suave").attr("x", 0).attr("y", 20).text(d => d.texto);
    const p = f.filter(d => d.tipo === "partido");
    const nom = lado => p.append("text").attr("y", 15).attr("dy", ".35em")
      .attr("x", lado === "local" ? centro - caja / 2 - 10 : centro + caja / 2 + 10).attr("text-anchor", lado === "local" ? "end" : "start")
      .attr("class", d => d.ganador === d[lado] ? "etq-fuerte" : "etq").text(d => d[lado])
      .each(function() { recortarEtq(this, centro - caja / 2 - 14); });
    nom("local"); nom("visitante");
    p.append("rect").attr("x", centro - caja / 2).attr("y", 3).attr("width", caja).attr("height", 24).attr("rx", 4).attr("fill", "var(--celeste-suave)");
    const res = p.append("text").attr("x", centro).attr("y", 15).attr("dy", ".35em").attr("text-anchor", "middle").attr("font-family", "var(--mono)")
      .attr("font-size", 13).attr("font-weight", 650).attr("fill", "var(--ink)").text(d => `${d.goles_local} – ${d.goles_visitante}`);
    p.filter(d => d.penales_local != null).append("text").attr("x", centro).attr("y", 38).attr("text-anchor", "middle")
      .attr("font-family", "var(--mono)").attr("font-size", 11).attr("fill", "var(--faint-texto)").text(d => L.penales(d.penales_local, d.penales_visitante));
    if (a) aparecer(res, 100);
    p.append("rect").attr("width", ancho).attr("height", d => alto(d)).attr("fill", "transparent")
      .on("pointerenter", (ev, d) => mostrarTip(el, `<b>${d.local} ${d.goles_local} – ${d.goles_visitante} ${d.visitante}</b><br>${mayus(d.fase)}` +
        (d.como_termino === "alargue" ? `<br>${L.conAlargue}` : "") +
        (d.penales_local != null ? `<br>${L.penales(d.penales_local, d.penales_visitante)}` : "") + `<br>${d.ganador ? L.gano(d.ganador) : L.empate}`,
        centro, ys[filas.indexOf(d)] + 4))
      .on("pointerleave", ocultarSiMouse);
  }),
  // el último torneo, una zona por vez, con los puntos de partidos ganados y de empates. En negrita, los que jugaron las eliminatorias y,
  // con la fase regular en juego o los octavos a medio jugar, los ocho primeros de cada zona hasta ahora
  "temp-zonas": conTablas("temp-zonas", ["futbol_temporada_zonas"], a => {
    leyenda("temp-zonas-ley", ZONA_PUNTOS());
    const todas = T.futbol_temporada_zonas, max = d3.max(todas, r => r.puntos) || 1;
    const octavos = todas.filter(r => r.hasta_donde_llego).length >= 8 * new Set(todas.map(r => r.zona)).size;
    const filas = todas.filter(r => r.zona === MED["temp-zonas"])
      .map(r => ({...r, codigo_indec: r.club, territorio: L.clubCorto(r.club), de_ganados: 3 * r.ganados, de_empates: r.empatados}));
    apiladasH(G("temp-zonas"), {anim: a, data: filas, claves: ZONA_PUNTOS(), sinProv: true, recortar: true, sinValores: true,
      izq: angosto => angosto ? 112 : 136, max, ticks: d3.range(0, max + 1, 10), ejeF: n0, valF: n0, tipF: n0,
      alFinal: d => n0(d.puntos) + (d.hasta_donde_llego === "campeón" ? ` · ${L.campeon}` : ""), tipExtra: L.zonaTip,
      fuerte: d => d.hasta_donde_llego !== "" || (!octavos && d.puesto <= 8)});
  }),
  "temp-tabla": conTablas("temp-tabla", ["futbol_temporada_tabla"], a => {
    leyenda("temp-tabla-ley", TEMP_TRAMOS());
    const filas = T.futbol_temporada_tabla.map(r => ({...r, codigo_indec: r.club, territorio: L.clubCorto(r.club)}));
    const max = d3.max(filas, r => r.puntos);
    apiladasH(G("temp-tabla"), {anim: a, data: filas, claves: TEMP_TRAMOS(), sinProv: true, recortar: true, sinValores: true,
      izq: angosto => angosto ? 112 : 136, max, ticks: d3.range(0, max + 1, 10), ejeF: n0, valF: n0, tipF: n0,
      alFinal: d => n0(d.puntos), tipExtra: L.tablaTip, fuerte: () => false});
  }),
  "temp-puntos": conTablas("temp-puntos", ["futbol_temporada_evolucion", "futbol_temporada_tabla"], a => {
    const el = G("temp-puntos"); if (!el) return;
    const clubes = T.futbol_temporada_tabla.slice(0, TEMP_LINEAS).map(r => r.club);
    const serie = d3.group(T.futbol_temporada_evolucion, r => r.club);
    const largo = d3.max(clubes, c => (serie.get(c) || []).length) || 0;
    // cada línea llega hasta el último partido que jugó su equipo
    const data = d3.range(0, largo + 1).map(n => ({partido: n, ...Object.fromEntries(clubes.map((c, i) => {
      const s = serie.get(c) || [];
      return [`c${i}`, n === 0 ? 0 : n <= s.length ? +s[n - 1].puntos : null];
    }))}));
    const estilo = TIT_LINEAS();
    lineas(el, {anim: a, data, x: "partido", escalones: true, vf: n0,
      series: clubes.map((c, i) => ({k: `c${i}`, lab: c, corto: L.clubCorto(c), ...estilo[i % estilo.length]}))});
  }),
  "temp-goleadores": conTablas("temp-goleadores", ["futbol_temporada_goleadores"], a => {
    const claves = [{k: "de_jugada", lab: L.deJugada, c: NAR}, {k: "de_penal", lab: L.dePenal, c: css("--celeste"), texto: css("--ink")}];
    leyenda("temp-goleadores-ley", claves);
    const todos = T.futbol_temporada_goleadores, corte = todos.length ? todos[Math.min(TEMP_GOLEADORES, todos.length) - 1].goles : 0;
    let elegidos = todos.filter(r => r.goles >= corte);
    if (elegidos.length > TEMP_GOLEADORES_MAX && todos.some(r => r.goles > corte)) elegidos = todos.filter(r => r.goles > corte);
    const filas = elegidos.map(r => ({...r, codigo_indec: `${r.jugador} ${r.club}`, territorio: r.jugador}));
    const max = d3.max(filas, r => r.goles), paso = max > 10 ? 5 : max > 4 ? 2 : 1;
    apiladasH(G("temp-goleadores"), {anim: a, data: filas, claves, sinProv: true, recortar: true, sinValores: true,
      izq: angosto => angosto ? 128 : 160, max, ticks: d3.range(0, max + 1, paso), ejeF: n0, valF: n0, tipF: n0,
      alFinal: d => n0(d.goles), tipExtra: L.goleadorTip, fuerte: () => false});
  }),
  "olim-atletas": a => {
    const claves = [{k: "hombres", lab: L.varones, c: NAR}, {k: "mujeres", lab: L.mujeres, c: FRI}];
    leyenda("olim-atletas-ley", claves);
    columnasApiladas(G("olim-atletas"), {anim: a, data: olimVerano(), claves, cadaTick: 3, vf: n0, af: n0, l: 36, unidad: L.atletas});
  },
});
};
