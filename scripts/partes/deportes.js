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
// los escudos de los clubes (quinto PR de Deportes, 14 de diciembre de 2026, pedido del autor: "los escudos lindos como fueron en rutas
// comerciales"): 03 pone acá los que hay (club: archivo de sitio/datos/escudos/, scripts/escudos.py). Van sueltos, sin el círculo blanco de
// las banderas, y un club sin escudo libre lleva sus iniciales en un círculo gris (las dos cosas, elegidas por el autor ese día). Junto al
// nombre siempre: el escudo no lleva texto alternativo
const ESCUDOS = /*ESCUDOS*/{};
const iniciales = n => n.replace(/['’.]/g, "").split(/[\s-]+/).filter(p => p && !/^(de|del|la|las|los|el|y)$/i.test(p)).slice(0, 2)
  .map(p => p[0]).join("").toUpperCase();
const escudo = (club, lado = 28) => ESCUDOS[club]
  ? `<img class="esc" src="${RAIZ}datos/escudos/${ESCUDOS[club]}.png" style="--lado:${lado}px" width="${lado}" height="${lado}" alt="" decoding="async">`
  : `<span class="esc esc-sin" style="--lado:${lado}px" aria-hidden="true">${iniciales(club)}</span>`;
// lo mismo en un gráfico: g ya está en su lugar, y el escudo ocupa un cuadrado de lado x lado
function escudoSvg(g, club, lado) {
  if (ESCUDOS[club]) { g.append("image").attr("href", `${RAIZ}datos/escudos/${ESCUDOS[club]}.png`).attr("width", lado).attr("height", lado); return; }
  g.append("circle").attr("cx", lado / 2).attr("cy", lado / 2).attr("r", lado / 2).attr("fill", "var(--superficie-3)");
  g.append("text").attr("x", lado / 2).attr("y", lado / 2).attr("dy", ".35em").attr("text-anchor", "middle").attr("font-family", "var(--mono)")
    .attr("font-size", Math.max(8, Math.round(lado * .38))).attr("font-weight", 600).attr("fill", "var(--muted)").text(iniciales(club));
}
// el escudo antes del nombre en las barras (apiladasH, cfg.marca): el de la fila, o el primero de un jugador que cambió de club
const marcaClub = clave => (g, d, lado) => escudoSvg(g, String(d[clave]).split(" · ")[0], lado);
// las banderas redondas de los rivales de la Selección, las de Rutas comerciales (circle-flags, sitio/img/paises/), con el mismo borde. La
// Alemania Federal tenía la bandera de hoy. Los seleccionados que ya no existen o que no son de un país (la Unión Soviética, Inglaterra,
// Cataluña...) llevan sus iniciales, como un club sin escudo
const BANDERA_PAIS = {"Uruguay": "uy", "Paraguay": "py", "Brasil": "br", "Chile": "cl", "Perú": "pe", "Bolivia": "bo", "Colombia": "co", "Ecuador": "ec",
  "México": "mx", "Venezuela": "ve", "Italia": "it", "España": "es", "Francia": "fr", "Alemania Federal": "de", "Polonia": "pl", "Alemania": "de",
  "Estados Unidos": "us", "Países Bajos": "nl", "Australia": "au", "Bulgaria": "bg", "Nigeria": "ng", "Costa Rica": "cr", "Portugal": "pt", "Suiza": "ch",
  "Hungría": "hu", "Japón": "jp", "Croacia": "hr", "Rumania": "ro", "Arabia Saudita": "sa", "Bélgica": "be", "Irlanda": "ie", "Israel": "il",
  "Jamaica": "jm", "Serbia": "rs", "Austria": "at", "Bosnia y Herzegovina": "ba", "Canadá": "ca", "Corea del Sur": "kr", "Egipto": "eg",
  "El Salvador": "sv", "Guatemala": "gt", "Haití": "ht", "Honduras": "hn", "Marruecos": "ma", "Panamá": "pa", "Sudáfrica": "za", "Suecia": "se",
  "Angola": "ao", "Argelia": "dz", "Camerún": "cm", "Catar": "qa", "Costa de Marfil": "ci", "Dinamarca": "dk", "Grecia": "gr", "Irán": "ir",
  "Islandia": "is", "Noruega": "no", "Rusia": "ru", "Albania": "al", "Benín": "bj", "Bielorrusia": "by", "Burkina Faso": "bf", "Cabo Verde": "cv",
  "China": "cn", "Curazao": "cw", "Emiratos Árabes Unidos": "ae", "Eslovenia": "si", "Estonia": "ee", "Ghana": "gh", "Hong Kong": "hk", "India": "in",
  "Indonesia": "id", "Irak": "iq", "Jordania": "jo", "Libia": "ly", "Lituania": "lt", "Mauritania": "mr", "Nicaragua": "ni", "Puerto Rico": "pr",
  "Singapur": "sg", "Trinidad y Tobago": "tt", "Túnez": "tn", "Zambia": "zm"};
const marcaPais = clave => (g, d, lado) => {
  const iso = BANDERA_PAIS[d[clave]];
  if (!iso) return escudoSvg(g, d[clave], lado);
  g.append("image").attr("href", `${RAIZ}img/paises/${iso}.svg`).attr("width", lado).attr("height", lado);
  g.append("circle").attr("cx", lado / 2).attr("cy", lado / 2).attr("r", lado / 2 - .5).attr("fill", "none").attr("stroke", "var(--borde)");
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
  // el historial entre clubes (14 de diciembre de 2026): qué partidos cuentan, con las decisiones del autor de ese día
  "hc-duelo-nota": `Cuenta todos los partidos de Primera División desde ${dpt.hc_ini}: los del campeonato de cada temporada, con sus ` +
    `desempates y finales, las liguillas, las promociones, los torneos promocionales de los años ochenta, la Copa de Honor y la Copa de Oro de ` +
    `1936 y la Copa de la Liga Profesional (${n0(dpt.hc_comp.copa_liga)} partidos), que la tabla histórica de la AFA no cuenta. Los partidos que ` +
    `se dieron por ganados a uno de los dos en el escritorio (${n0(dpt.hc_tipos.adjudicado)}) cuentan con ese resultado, con los goles que se ` +
    `hicieron en la cancha, y los suspendidos (${n0(dpt.hc_tipos.suspendido)}), como quedaron. La fusión de Atlanta y Argentinos Juniors de ` +
    `1934 cuenta para Argentinos Juniors. ${n0(dpt.hc_sin_fecha)} partidos no tienen fecha en la fuente y van en el orden de su temporada. Los ` +
    `partidos salen de las páginas de cada temporada de la RSSSF, transcriptas una por una (los más recientes que la RSSSF todavía no sumó no están), y se comparan con las tablas de posiciones de ` +
    `esas páginas y con la tabla histórica de la RSSSF: las diferencias, casi todas de la era amateur, vienen de partidos que faltan en la fuente o que figuran con otro resultado. Al ` +
    `pasar el mouse o deslizar el dedo sobre la línea se ve cada partido. La tabla tiene los partidos de los dos clubes que se ven.`,
  "hc-series-nota": `Los clásicos son diez rivalidades de clubes de una misma ciudad o de barrios vecinos, y las series más jugadas, las ` +
    `${n0(dpt.hc_series)} de dos clubes con más partidos en Primera. Un clásico es más parejo cuanto menor es la diferencia entre los partidos ` +
    `que ganó cada uno, como parte de los que jugaron. En cada barra, a la izquierda van los partidos que ganó el club que más ganó, en el medio ` +
    `los empates y a la derecha los del otro: las marcas arriba y abajo de la barra señalan la mitad. Cuentan los mismos partidos que en «¿Quién ganó más partidos entre dos ` +
    `clubes?». Al tocar una barra se ve ese historial. El CSV tiene los ${n0(dpt.hc_pares)} pares de clubes que se enfrentaron en Primera.`,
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
    apiladasH(G("sel-rivales"), {anim: a, data: filas, claves: FUT_COLORES(), sinProv: true, izq: angosto => angosto ? 114 : 140,
      marca: marcaPais("rival"),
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
      izq: angosto => angosto ? 182 : 214, marca: marcaClub("club"),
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
    // el escudo de cada uno junto al resultado (14 de diciembre de 2026), y el nombre del lado de afuera
    const ESC = 18, nom = lado => {
      p.append("g").attr("transform", d => `translate(${lado === "local" ? centro - caja / 2 - 8 - ESC : centro + caja / 2 + 8},${15 - ESC / 2})`)
        .each(function(d) { escudoSvg(d3.select(this), d[lado], ESC); });
      p.append("text").attr("y", 15).attr("dy", ".35em")
        .attr("x", lado === "local" ? centro - caja / 2 - 16 - ESC : centro + caja / 2 + 16 + ESC).attr("text-anchor", lado === "local" ? "end" : "start")
        .attr("class", d => d.ganador === d[lado] ? "etq-fuerte" : "etq").text(d => d[lado])
        .each(function() { recortarEtq(this, centro - caja / 2 - 20 - ESC); });
    };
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
      izq: angosto => angosto ? 142 : 166, marca: marcaClub("club"), max, ticks: d3.range(0, max + 1, 10), ejeF: n0, valF: n0, tipF: n0,
      alFinal: d => n0(d.puntos) + (d.hasta_donde_llego === "campeón" ? ` · ${L.campeon}` : ""), tipExtra: L.zonaTip,
      fuerte: d => d.hasta_donde_llego !== "" || (!octavos && d.puesto <= 8)});
  }),
  "temp-tabla": conTablas("temp-tabla", ["futbol_temporada_tabla"], a => {
    leyenda("temp-tabla-ley", TEMP_TRAMOS());
    const filas = T.futbol_temporada_tabla.map(r => ({...r, codigo_indec: r.club, territorio: L.clubCorto(r.club)}));
    const max = d3.max(filas, r => r.puntos);
    apiladasH(G("temp-tabla"), {anim: a, data: filas, claves: TEMP_TRAMOS(), sinProv: true, recortar: true, sinValores: true,
      izq: angosto => angosto ? 142 : 166, marca: marcaClub("club"), max, ticks: d3.range(0, max + 1, 10), ejeF: n0, valF: n0, tipF: n0,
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
      izq: angosto => angosto ? 158 : 190, marca: marcaClub("club"), max, ticks: d3.range(0, max + 1, paso), ejeF: n0, valF: n0, tipF: n0,
      alFinal: d => n0(d.goles), tipExtra: L.goleadorTip, fuerte: () => false});
  }),
  "olim-atletas": a => {
    const claves = [{k: "hombres", lab: L.varones, c: NAR}, {k: "mujeres", lab: L.mujeres, c: FRI}];
    leyenda("olim-atletas-ley", claves);
    columnasApiladas(G("olim-atletas"), {anim: a, data: olimVerano(), claves, cadaTick: 3, vf: n0, af: n0, l: 36, unidad: L.atletas});
  },
});
// ---- El historial entre clubes (14 de diciembre de 2026, quinto PR de Deportes, docs/roadmap/DEPORTES.md) ----
// Diseño elegido por el autor ese día ("Tablero, variante A"): los dos clubes con sus escudos y un botón para darlos vuelta, la tira de
// cifras de Rutas comerciales, la línea de quién va adelante y los últimos partidos. Los datos: sitio/datos/historial/ (el índice y un
// archivo por club, scripts/futbol_historial_sitio.py), que se bajan al dibujar la ficha. La cuenta es la misma que hace duelo() en Python
// para el texto que deja escrito el armado (Boca Juniors y River Plate): si cambia una, cambia la otra
const HC = {v: document.getElementById("hc-tablero")?.dataset.v || "", indice: null, club: {}, a: "Boca Juniors", b: "River Plate", turno: 0};
const hcJson = f => d3.json(`${RAIZ}datos/historial/${f}.json?v=${HC.v}`);
const hcIndice = () => HC.indice ? Promise.resolve(HC.indice)
  : (HC.pide ||= hcJson("indice").then(i => (HC.indice = i), err => { HC.pide = null; throw err; }));
const hcPartidos = arch => HC.club[arch] ? Promise.resolve(HC.club[arch]) : hcJson(arch).then(p => (HC.club[arch] = p));
const hcClub = nombre => HC.indice.clubes.find(c => c.nombre === nombre);
// cada partido del archivo de un club: [año, fecha, rival, local, goles a favor, en contra, G/E/P, competencia, tipo]
const HC_COMP = {liga: "Campeonato", liguilla: "Liguilla", promocion: "Promoción", promocional: "Torneo promocional", copa_liga: "Copa de la Liga",
  copa_1936: "Copa de Honor o Copa de Oro de 1936"};
const HC_TIPO = {jugado: "", adjudicado: "adjudicado", suspendido: "suspendido", sin_goles: "sin los goles"};
const HC_TIPO_TABLA = {jugado: "Jugado", adjudicado: "Adjudicado (los goles son los de la cancha)", suspendido: "Suspendido, quedó como estaba",
  sin_goles: "Sin los goles en la fuente"};
const MES_C = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sept", "oct", "nov", "dic"];
// "12 dic 2026", y el año de la temporada si la fuente no da la fecha
const hcFecha = r => r[1] ? `${+r[1].slice(8)} ${MES_C[+r[1].slice(5, 7) - 1]} ${r[1].slice(0, 4)}` : String(r[0]);
// el historial de a contra b, desde el archivo de a: lo mismo que duelo() de scripts/futbol_historial_sitio.py, más los partidos y el saldo
// partido a partido (los ganados por a menos los ganados por b)
function hcDuelo(a, b, filas) {
  const ib = HC.indice.clubes.findIndex(c => c.nombre === b), ps = filas.filter(r => r[2] === ib);
  let s = 0;
  const saldo = ps.map(r => (s += r[6] === "G" ? 1 : r[6] === "P" ? -1 : 0)), signo = Math.sign(s);
  let ultimoAtras = -1, iMax = 0, iMin = 0;
  saldo.forEach((v, i) => { if (v * signo <= 0) ultimoAtras = i; if (v > saldo[iMax]) iMax = i; if (v < saldo[iMin]) iMin = i; });
  const cuenta = k => ps.filter(r => r[6] === k).length;
  return {a, b, ps, saldo, iMax, iMin, pj: ps.length, ga: cuenta("G"), e: cuenta("E"), gb: cuenta("P"),
    fa: d3.sum(ps, r => r[4] || 0), fb: d3.sum(ps, r => r[5] || 0), desde: ps[0]?.[0], hasta: ps[ps.length - 1]?.[0],
    adelante: signo > 0 ? a : signo < 0 ? b : null, adelante_desde: signo ? ps[ultimoAtras + 1][0] : null,
    max_a: ps.length ? [Math.max(saldo[iMax], 0), ps[iMax][0]] : [0, null], max_b: ps.length ? [Math.max(-saldo[iMin], 0), ps[iMin][0]] : [0, null]};
}
const hcEntre = (d, h) => d === h ? `en ${d}` : `de ${d} a ${h}`;
// la tarjeta de cada club: el escudo, el nombre y los años en Primera (el select, transparente encima, es el que se toca)
function hcCabecera(lado, club) {
  const c = hcClub(club);
  $(`hc-esc-${lado}`).innerHTML = escudo(club, 44);
  $(`hc-nom-${lado}`).textContent = club;
  $(`hc-desde-${lado}`).textContent = `En Primera ${hcEntre(c.desde, c.hasta)}`;
  $(`hc-${lado}`).value = c.archivo;
}
const hcKpi = (tit, cifra, sub, clase = "") => `<div class="rt-kpi"><p class="rt-k-tit">${tit}</p><p class="rt-k-cifra${clase}">${cifra}</p>` +
  `<p class="rt-k-sub">${sub}</p></div>`;
function hcKpis(s) {
  const parte = v => `${pct(100 * v / s.pj)} de los partidos`, ca = L.clubCorto(s.a), cb = L.clubCorto(s.b);
  const dif = s.fa - s.fb;
  return `<div class="rt-kpis hc-kpis">` +
    hcKpi("Partidos en Primera", n0(s.pj), mayus(hcEntre(s.desde, s.hasta))) +
    hcKpi(`Ganó ${ca}`, escudo(s.a, 30) + n0(s.ga), parte(s.ga), " hc-k-esc") +
    hcKpi("Empates", n0(s.e), parte(s.e)) +
    hcKpi(`Ganó ${cb}`, escudo(s.b, 30) + n0(s.gb), parte(s.gb), " hc-k-esc") +
    hcKpi("Goles", `${n0(s.fa)}<span class="hc-k-a"> a </span>${n0(s.fb)}`,
      dif ? `${dif > 0 ? ca : cb} hizo ${n0(Math.abs(dif))} más` : "Los dos hicieron los mismos") + `</div>`;
}
// los últimos partidos, el más reciente arriba. En negrita, el que ganó
function hcUltimos(s) {
  return s.ps.slice(-7).reverse().map(r => {
    const [l, v, gl, gv] = r[3] ? [s.a, s.b, r[4], r[5]] : [s.b, s.a, r[5], r[4]];
    const gana = r[6] === "G" ? s.a : r[6] === "P" ? s.b : null, tipo = HC_TIPO[HC.indice.tipos[r[8]]];
    return `<li><time${r[1] ? ` datetime="${r[1]}"` : ""}>${hcFecha(r)}</time>` +
      `<span class="hc-l${gana === l ? " gana" : ""}">${L.clubCorto(l)}${escudo(l, 20)}</span>` +
      `<span class="hc-r">${gl ?? "–"} - ${gv ?? "–"}${tipo ? `<small>${tipo}</small>` : ""}</span>` +
      `<span class="hc-v${gana === v ? " gana" : ""}">${escudo(v, 20)}${L.clubCorto(v)}</span></li>`;
  }).join("");
}
// el texto de una línea del cuadro y de la tabla: "Boca Juniors 2 - 1 River Plate"
const hcPartido = (s, r) => {
  const [l, v, gl, gv] = r[3] ? [s.a, s.b, r[4], r[5]] : [s.b, s.a, r[5], r[4]];
  return {l, v, gl, gv};
};
let hcClips = 0;
// ¿quién va adelante? Los ganados por uno menos los del otro, sumados partido a partido: arriba de la raya va adelante el primero
function hcSaldo(el, s, anim) {
  const angosto = el.clientWidth < 520, n = s.pj;
  const C = lienzo(el, angosto ? 230 : 280, {t: 30, r: 6, b: 26, l: 34});
  const {g, iw, ih} = C, id = `hc-clip${++hcClips}`;
  const pts = [{i: 0, v: 0}, ...s.saldo.map((v, i) => ({i: i + 1, v}))];
  // la altura, la de la mayor ventaja de cada lado (al menos 3), con lugar para los nombres (abajo, más: el nombre va debajo de la línea)
  const alto = Math.max(3, d3.max(pts, p => p.v)), bajo = Math.max(3, -d3.min(pts, p => p.v));
  const x = d3.scaleLinear([0, n], [0, iw]), y = d3.scaleLinear([-bajo - Math.max(2, bajo * .45), alto * 1.25], [ih, 0]);
  const defs = C.svg.append("defs");
  defs.append("clipPath").attr("id", `${id}a`).append("rect").attr("width", iw).attr("height", y(0));
  defs.append("clipPath").attr("id", `${id}b`).append("rect").attr("y", y(0)).attr("width", iw).attr("height", ih - y(0));
  // las décadas: una raya donde empieza cada una (cada 20 años, o 40 en el celular), con su año debajo
  const cada = angosto ? 40 : 20, decadas = [];
  let ultima = -1, ultX = -99;
  s.ps.forEach((r, i) => {
    const d = Math.floor(r[0] / 10) * 10;
    if (d !== ultima && d % cada === 0 && x(i) - ultX > 34) { decadas.push({x: x(i), d}); ultX = x(i); }
    if (d !== ultima) ultima = d;
  });
  const eje = g.append("g").attr("class", "hc-eje");
  eje.selectAll("line").data(decadas).join("line").attr("x1", d => d.x).attr("x2", d => d.x).attr("y1", 0).attr("y2", ih);
  eje.selectAll("text.d").data(decadas).join("text").attr("class", "d").attr("x", d => d.x).attr("y", ih + 18).attr("text-anchor", "middle").text(d => d.d);
  const marcas = d3.ticks(0, Math.max(alto, bajo), angosto ? 3 : 4).filter(v => v > 0 && Number.isInteger(v));
  eje.selectAll("text.v").data([...marcas.filter(v => v <= alto), ...marcas.filter(v => v <= bajo).map(v => -v)]).join("text").attr("class", "v").attr("x", -6).attr("y", v => y(v))
    .attr("dy", ".35em").attr("text-anchor", "end").text(v => (v > 0 ? "+" : "−") + n0(Math.abs(v)));
  const area = d3.area().x(p => x(p.i)).y0(y(0)).y1(p => y(p.v)).curve(d3.curveStepAfter);
  const dib = g.append("g");
  dib.append("path").attr("class", "hc-area-a").attr("d", area(pts)).attr("clip-path", `url(#${id}a)`);
  dib.append("path").attr("class", "hc-area-b").attr("d", area(pts)).attr("clip-path", `url(#${id}b)`);
  g.append("line").attr("class", "hc-cero").attr("x1", 0).attr("x2", iw).attr("y1", y(0)).attr("y2", y(0));
  dib.append("path").attr("class", "hc-linea").attr("d", d3.line().x(p => x(p.i)).y(p => y(p.v)).curve(d3.curveStepAfter)(pts));
  // dónde terminó, con quién va adelante, y la mayor ventaja de cada uno (si no es la de hoy)
  const fin = pts[pts.length - 1], quien = fin.v > 0 ? s.a : fin.v < 0 ? s.b : null;
  dib.append("circle").attr("class", "hc-fin").attr("cx", x(fin.i)).attr("cy", y(fin.v)).attr("r", 4);
  const rot = (texto, xp, yp) => {
    const t = g.append("text").attr("class", "hc-anot").attr("y", yp).text(texto), w = t.node().getComputedTextLength?.() || 0;
    t.attr("x", Math.max(0, Math.min(iw - w, xp - w / 2)));
    return {x0: Math.max(0, Math.min(iw - w, xp - w / 2)), w, y: yp};
  };
  const ocupado = [rot(quien ? `+${n0(Math.abs(fin.v))} ${L.clubCorto(quien)}` : "Empatados", x(fin.i) - 40, y(fin.v) + (fin.v >= 0 ? -10 : 18))];
  [[s.max_a[0], s.iMax, s.a, -10], [s.max_b[0], s.iMin, s.b, 18]].forEach(([m, i, club, dy]) => {
    if (!m || i === n - 1) return;
    const xp = x(i + 1), yp = y(s.saldo[i]) + dy, txt = `Mayor ventaja de ${L.clubCorto(club)}: ${n0(m)}, en ${s.ps[i][0]}`;
    const choca = ocupado.some(o => Math.abs(o.y - yp) < 16 && xp + 120 > o.x0 && xp - 120 < o.x0 + o.w);
    if (!choca) ocupado.push(rot(txt, xp, yp));
  });
  if (anim) aparecer(dib, 0);
  // el cuadro de cada partido, al pasar el mouse o deslizar el dedo
  const guia = g.append("line").attr("class", "hc-guia").attr("y1", 0).attr("y2", ih).attr("opacity", 0);
  const punto = g.append("circle").attr("class", "hc-fin").attr("r", 4).attr("opacity", 0);
  g.append("rect").attr("width", iw).attr("height", ih).attr("fill", "transparent")
    .on("pointermove", ev => {
      const [mx] = d3.pointer(ev), i = Math.max(1, Math.min(n, Math.round(x.invert(mx)))), r = s.ps[i - 1], v = s.saldo[i - 1];
      const p = hcPartido(s, r), tipo = HC_TIPO[HC.indice.tipos[r[8]]];
      guia.attr("x1", x(i)).attr("x2", x(i)).attr("opacity", 1);
      punto.attr("cx", x(i)).attr("cy", y(v)).attr("opacity", 1);
      mostrarTip(el, `<b>${hcFecha(r)}</b><br>${p.l} ${p.gl ?? "–"} - ${p.gv ?? "–"} ${p.v}<br>${HC_COMP[HC.indice.competencias[r[7]]]}` +
        (tipo ? `, ${tipo}` : "") + `<br>${v ? `${L.clubCorto(v > 0 ? s.a : s.b)} +${n0(Math.abs(v))} en el historial` : "Historial empatado"}`,
        34 + x(i), 30 + y(v));
    })
    .on("pointerleave", ev => { guia.attr("opacity", 0); punto.attr("opacity", 0); ocultarSiMouse(ev); });
}
function hcTablero(el, s, anim) {
  el.removeAttribute("aria-busy");
  if (!s.pj) { el.innerHTML = `<p class="nota">${s.a} ${yE(s.b)} no se enfrentaron en Primera División.</p>`; return; }
  const ca = L.clubCorto(s.a), cb = L.clubCorto(s.b);
  el.innerHTML = hcKpis(s) + `<div class="hc-paneles">` +
    `<section class="rt-card"><h3 class="rt-card-tit">¿Quién va adelante en el historial?</h3>` +
    `<p class="rt-card-sub">Partidos ganados por ${s.a} menos los ganados por ${s.b}, sumados partido a partido desde ${s.desde}</p>` +
    `<div class="pol-ley hc-ley" aria-hidden="true"><span><i class="hc-sw-a"></i>${ca} adelante</span><span><i class="hc-sw-b"></i>${cb} adelante</span></div>` +
    `<div class="hc-graf"></div></section>` +
    `<section class="rt-card"><h3 class="rt-card-tit">¿Cómo salieron los últimos partidos?</h3>` +
    `<p class="rt-card-sub">En Primera División, el más reciente arriba</p><ol class="hc-ultimos">${hcUltimos(s)}</ol></section></div>`;
  hcSaldo(el.querySelector(".hc-graf"), s, anim);
}
// las dos listas: los clásicos, del más parejo al menos parejo, o las series más jugadas. A la izquierda, el que más ganó
MED["hc-series"] = MED["hc-series"] || "clasicos";
function hcLista(I) {
  const nom = I.clubes.map(c => c.nombre);
  const base = MED["hc-series"] === "series" ? I.series : [...I.clasicos].sort((p, q) => p.paridad - q.paridad || q.pj - p.pj);
  return base.map(x => {
    const [izq, gi, der, gd] = x.ga >= x.gb ? [nom[x.a], x.ga, nom[x.b], x.gb] : [nom[x.b], x.gb, nom[x.a], x.ga];
    return {izq, der, gi, gd, e: x.e, pj: x.pj, desde: x.desde};
  });
}
const HC_TRAMOS = () => [{k: "gi", lab: "Ganados por el de la izquierda", c: NAR}, {k: "e", lab: "Empates", c: css("--celeste")},
  {k: "gd", lab: "Ganados por el de la derecha", c: css("--plata")}];
// ir al historial de dos clubes desde una lista
function hcVer(a, b) {
  HC.a = a; HC.b = b;
  cambiarVista("hc-duelo");
  const destino = document.getElementById("f-historial-clubes");
  destino?.scrollIntoView({behavior: REDUCIR ? "auto" : "smooth", block: "start"});
  avisar(`${a} ${yE(b)}`);
}
function hcSeries(el, I, anim) {
  const filas = hcLista(I), w = Math.max(300, el.clientWidth), angosto = w < 520, alto = angosto ? 70 : 54, lado = 20;
  const C = lienzo(el, filas.length * alto + 4, {t: 2, r: 0, b: 2, l: 0});
  const tramos = HC_TRAMOS(), x = d3.scaleLinear([0, 1], [0, w]);
  const f = C.g.selectAll("g.f").data(filas).join("g").attr("class", "f hc-fila").attr("transform", (d, i) => `translate(0,${i * alto})`);
  f.each(function(d) {
    const s = d3.select(this), medio = angosto ? w / 2 - lado - 14 : w / 2 - lado - 70;
    escudoSvg(s.append("g").attr("transform", "translate(0,0)"), d.izq, lado);
    escudoSvg(s.append("g").attr("transform", `translate(${w - lado},0)`), d.der, lado);
    // en el celular, el nombre corto de la temporada ("Estudiantes", "Gimnasia LP"): el largo se cortaba con puntos suspensivos
    const nom = c => angosto ? L.clubCorto(c) : c;
    s.append("text").attr("class", "etq-fuerte").attr("x", lado + 8).attr("y", lado / 2).attr("dy", ".35em").text(nom(d.izq)).each(function() { recortarEtq(this, medio); });
    s.append("text").attr("class", "etq-fuerte").attr("x", w - lado - 8).attr("y", lado / 2).attr("dy", ".35em").attr("text-anchor", "end").text(nom(d.der))
      .each(function() { recortarEtq(this, medio); });
    const pj = `${n0(d.pj)} partidos desde ${d.desde}`;
    s.append("text").attr("class", "etq-suave hc-pj").attr("x", w / 2).attr("y", angosto ? 62 : lado / 2).attr("dy", angosto ? 0 : ".35em")
      .attr("text-anchor", "middle").text(pj);
    let acc = 0;
    tramos.forEach(t => {
      const v = d[t.k] / d.pj, x0 = acc; acc += v;
      const r = s.append("rect").attr("class", "parte").attr("x", x(x0)).attr("y", 26).attr("height", 20).attr("width", Math.max(0, x(v) - 1))
        .attr("fill", t.c);
      if (anim) r.attr("width", 0).transition().delay(escalon(null, filas.indexOf(d), filas)).duration(DUR_G).ease(EASE).attr("width", Math.max(0, x(v) - 1));
      if (x(v) >= 30) s.append("text").attr("class", "hc-n").attr("x", x(x0 + v / 2)).attr("y", 36).attr("dy", ".35em").attr("text-anchor", "middle")
        .attr("fill", tintaSobre(t.c)).text(n0(d[t.k]));
    });
    // la mitad de los partidos: una serie pareja tiene los empates sobre esta marca. Arriba y abajo de la barra, para no tapar los números
    [[21, 26], [46, 51]].forEach(([y1, y2]) => s.append("line").attr("class", "hc-mitad").attr("x1", w / 2).attr("x2", w / 2).attr("y1", y1).attr("y2", y2));
  });
  // cada fila es un botón: con el mouse, el dedo o el teclado (Enter o espacio) lleva ese par al tablero de arriba
  f.attr("tabindex", 0).attr("role", "button").attr("aria-label", d => `Ver el historial de ${d.izq} ${yE(d.der)}: ${n0(d.pj)} partidos desde ` +
    `${d.desde}, ${d.izq} ganó ${n0(d.gi)}, ${d.der} ganó ${n0(d.gd)} y empataron ${n0(d.e)}`)
    .on("keydown", (ev, d) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); hcVer(d.izq, d.der); } });
  f.append("rect").attr("class", "hc-foco").attr("x", 1).attr("y", -2).attr("width", w - 2).attr("height", alto - 2).attr("rx", 4)
    .attr("fill", "transparent").style("cursor", "pointer")
    .on("pointerenter", (ev, d) => mostrarTip(el, `<b>${d.izq} ${yE(d.der)}</b><br>${n0(d.pj)} partidos desde ${d.desde}<br>` +
      `${d.izq} ganó ${n0(d.gi)}, ${d.der} ganó ${n0(d.gd)} y empataron ${n0(d.e)}<br>Tocá para ver su historial`, w / 2, filas.indexOf(d) * alto + 4))
    .on("pointerleave", ocultarSiMouse)
    .on("click", (ev, d) => { ocultarTip(); hcVer(d.izq, d.der); });
}
["a", "b"].forEach(lado => document.getElementById(`hc-${lado}`)?.addEventListener("change", ev => {
  const club = ev.target.selectedOptions[0]?.textContent, otro = lado === "a" ? "b" : "a";
  if (!club) return;
  if (club === HC[otro]) HC[otro] = HC[lado];
  HC[lado] = club;
  cambiarVista("hc-duelo");
}));
document.getElementById("hc-cambiar")?.addEventListener("click", () => { [HC.a, HC.b] = [HC.b, HC.a]; cambiarVista("hc-duelo"); avisar(`${HC.a} ${yE(HC.b)}`); });
Object.assign(TABLA_PROPIA, {
  // "Ver tabla": los partidos de los dos clubes que se ven, y la lista que se ve
  "f-historial-clubes": () => hcIndice().then(() => hcPartidos(hcClub(HC.a).archivo)).then(filas => {
    const s = hcDuelo(HC.a, HC.b, filas);
    return s.ps.map(r => { const p = hcPartido(s, r); return {temporada: r[0], fecha: r[1], local: p.l, "goles del local": p.gl ?? "",
      "goles del visitante": p.gv ?? "", visitante: p.v, competencia: HC_COMP[HC.indice.competencias[r[7]]], partido: HC_TIPO_TABLA[HC.indice.tipos[r[8]]]}; });
  }),
  "f-historial-clasicos": () => hcIndice().then(I => hcLista(I).map(d => ({club: d.izq, "el otro club": d.der, partidos: d.pj,
    "ganados por el primero": d.gi, empates: d.e, "ganados por el otro": d.gd, desde: d.desde}))),
});
Object.assign(DIB, {
  "hc-duelo": a => {
    const el = G("hc-duelo"); if (!el) return;
    const yo = ++HC.turno, ca = HC.a, cb = HC.b;
    if (!el.querySelector(".hc-kpis")) esperando(el);
    hcIndice().then(() => { hcCabecera("a", ca); hcCabecera("b", cb); return hcPartidos(hcClub(ca).archivo); }).then(filas => {
      if (yo !== HC.turno) return;
      const s = hcDuelo(ca, cb, filas);
      hcTablero(el, s, a);
      $t("hc-duelo").textContent = textoHistorial(s);
    }).catch(() => { if (yo === HC.turno) sinDatos(el, "No se pudieron cargar los datos. Probá recargar la página."); });
  },
  "hc-series": a => {
    leyenda("hc-series-ley", HC_TRAMOS());
    const el = G("hc-series"); if (!el) return;
    if (!el.querySelector("svg")) esperando(el);
    hcIndice().then(I => hcSeries(el, I, a)).catch(() => sinDatos(el, "No se pudieron cargar los datos. Probá recargar la página."));
  },
});
};
