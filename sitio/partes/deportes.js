window.DATINA_PARTES = window.DATINA_PARTES || {};
window.DATINA_PARTES["deportes"] = () => {
const plural = (n, uno, varios) => `${n0(n)} ${n === 1 ? uno : varios}`;
const MES_C = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sept", "oct", "nov", "dic"];
const L = TXP.deportes = {
oro: "Oro", plata: "Plata", bronce: "Bronce", varones: "Varones", mujeres: "Mujeres", atletas: "atletas",
periodo: d => `${d.sede} ${d.anio}`,
ganados: "Ganados", empatados: "Empatados", perdidos: "Perdidos", partidos: "partidos", deJugada: "De jugada", dePenal: "De penal",
noFue: {no_participo: "No participó", no_clasifico: "No clasificó"},
instancia: d => d.instancia_texto,
profesional: "Profesionalismo", amateur: "Era amateur", disidente: "Ligas disidentes", titulos: "títulos", decada: p => p,
deLosCinco: "De los cinco clubes con más títulos", deLosDemas: "De los demás clubes",
tituloEntre: d => `<br>Primer título: ${d.primero}<br>Último: ${d.ultimo}`,
apertura: "Torneo Apertura", clausura: "Torneo Clausura",
tablaTip: d => (d.club !== d.territorio ? `<br>${d.club}` : "") + `<br>${n0(d.jugados)} ${d.jugados === 1 ? "partido" : "partidos"}: ${n0(d.ganados)} ${d.ganados === 1 ? "ganado" : "ganados"}, ` +
`${n0(d.empatados)} ${d.empatados === 1 ? "empatado" : "empatados"} ${yE(`${n0(d.perdidos)} ${d.perdidos === 1 ? "perdido" : "perdidos"}`)}` +
`<br>Goles: ${n0(d.goles_favor)} a favor y ${n0(d.goles_contra)} en contra`,
goleadorTip: d => `<br>${lista(d.club.split(" · "))}`,
topesGoleadores: () => [TEMP_GOLEADORES, TEMP_GOLEADORES_MAX],
clubCorto: c => ({"River Plate": "River", "Boca Juniors": "Boca", "Racing Club": "Racing", "Argentinos Juniors": "Argentinos",
"Atlético Tucumán": "Atl. Tucumán", "Barracas Central": "Barracas", "Belgrano de Córdoba": "Belgrano",
"Central Córdoba de Santiago del Estero": "Central Córdoba", "Defensa y Justicia": "Defensa", "Deportivo Madryn": "Dep. Madryn", "Deportivo Riestra": "Riestra",
"Estudiantes de La Plata": "Estudiantes", "Estudiantes de Río Cuarto": "Estudiantes RC", "Gimnasia y Esgrima de Mendoza": "Gimnasia (M)",
"Gimnasia y Esgrima La Plata": "Gimnasia LP", "Independiente Rivadavia": "Ind. Rivadavia", "Newell's Old Boys": "Newell's",
"San Martín de San Juan": "San Martín SJ", "Sarmiento de Junín": "Sarmiento", "Talleres de Córdoba": "Talleres",
"Unión de Santa Fe": "Unión", "Vélez Sarsfield": "Vélez"})[c] || c,
deGanados: "De partidos ganados", deEmpates: "De empates", campeon: "campeón",
zonaTip: d => (d.club !== d.territorio ? `<br>${d.club}` : "") + `<br>Puesto ${d.puesto} de la Zona ${d.zona}<br>` +
`${n0(d.jugados)} ${d.jugados === 1 ? "partido" : "partidos"}: ${n0(d.ganados)} ${d.ganados === 1 ? "ganado" : "ganados"}, ` +
`${n0(d.empatados)} ${d.empatados === 1 ? "empatado" : "empatados"} ${yE(`${n0(d.perdidos)} ${d.perdidos === 1 ? "perdido" : "perdidos"}`)}` +
`<br>Goles: ${n0(d.goles_favor)} a favor y ${n0(d.goles_contra)} en contra` +
(d.hasta_donde_llego === "campeón" ? "<br>Campeón del torneo" : d.hasta_donde_llego ? `<br>Llegó a ${d.hasta_donde_llego === "final" ? "la final" : d.hasta_donde_llego === "semifinal" ? "la semifinal" : d.hasta_donde_llego}` : ""),
diaPartidos: (fecha, fase) => {
const f = new Date(`${fecha}T12:00:00`);
return `${mayus(["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"][f.getDay()])} ${f.getDate()} de ` +
`${MESES[f.getMonth()]}${fase !== "fase regular" ? ` · ${mayus(fase)}` : ""}`;
},
penales: (a, b) => `Penales: ${a} a ${b}`,
conAlargue: "Con alargue", empate: "Empate", gano: e => `Ganó ${e}`,
v: s => s, pais: s => s, sede: s => s, deporte: d => d, fase: f => mayus(f),
deportesJuntos: s => s,
deportesLista: s => lista(s.split(" · ")),
persona: n => n,
y: (a, b) => `${a} ${yE(b)}`,
entre: (d, h) => d === h ? `en ${d}` : `de ${d} a ${h}`,
aniosDe: (d, h) => d === h ? d : `${d} a ${h}`,
aniosJuntos: xs => xs.join(" · "),
fecha: (f, conAnio) => `${+f.slice(8)} ${MES_C[+f.slice(5, 7) - 1]}${conAnio ? ` ${f.slice(0, 4)}` : ""}`,
penalesTabla: (a, b) => `${a} a ${b}`,
hcComp: {liga: "Campeonato", liguilla: "Liguilla", promocion: "Promoción", promocional: "Torneo promocional", copa_liga: "Copa de la Liga",
copa_1936: "Copa de Honor o Copa de Oro de 1936"},
hcTipo: {jugado: "", adjudicado: "adjudicado", suspendido: "suspendido", sin_goles: "sin los goles"},
hcTipoTabla: {jugado: "Jugado", adjudicado: "Adjudicado (los goles son los de la cancha)", suspendido: "Suspendido, quedó como estaba",
sin_goles: "Sin los goles en la fuente"},
historial: s => textoHistorial(s),
hcEnPrimera: (d, h) => `En Primera ${L.entre(d, h)}`,
hcPartidos: "Partidos en Primera", hcEmpates: "Empates", hcParte: p => `${p} de los partidos`, hcA: " a ",
hcMas: (c, n) => `${c} hizo ${n0(n)} más`, hcMismos: "Los dos hicieron los mismos",
hcEmpatados: "Empatados",
hcVentaja: (c, n, anio) => `Mayor ventaja de ${c}: ${n0(n)}, en ${anio}`,
hcSaldo: (c, n) => c ? `${c} +${n0(n)} en el historial` : "Historial empatado",
hcNunca: (a, b) => `${a} ${yE(b)} no se enfrentaron en Primera División.`,
hcQuien: "¿Quién va adelante en el historial?",
hcQuienSub: (a, b, desde) => `Partidos ganados por ${a} menos los ganados por ${b}, sumados partido a partido desde ${desde}`,
hcAdelante: c => `${c} adelante`,
hcUltimos: "¿Cómo salieron los últimos partidos?", hcUltimosSub: "En Primera División, el más reciente arriba",
hcIzq: "Ganados por el de la izquierda", hcDer: "Ganados por el de la derecha",
hcDesde: d => `${n0(d.pj)} partidos desde ${d.desde}`,
hcCuenta: d => `${d.izq} ganó ${n0(d.gi)}, ${d.der} ganó ${n0(d.gd)} y empataron ${n0(d.e)}`,
hcVer: d => `Ver el historial de ${d.izq} ${yE(d.der)}: ${L.hcDesde(d)}, ${L.hcCuenta(d)}`,
hcToca: "Tocá para ver su historial",
detalleLista: "Detalle de lo elegido en la lista", detalleEdicion: "Detalle de la edición elegida",
minuto: (m, penal) => `${m}'${penal ? " (penal)" : ""}`,
enContraDe: n => `${n}, en contra`,
resultado: p => `${mayus(p.resultado)}${p.penales ? `, y ${p.penales} por penales` : ""}`,
goleadores: d => `${d.goleador.includes(" · ") ? "Goleadores" : "Goleador"}: ${lista(d.goleador.split(" · "))}, ${plural(d.goles_goleador, "gol", "goles")}`,
partidosTit: "Partidos", golesFavor: "Goles a favor", golesContra: "Goles en contra", goles: "Goles", asistencias: "Asistencias",
niveles: [[1, "Primera fase"], [2, "Octavos"], [3, "Segunda fase"], [4, "Cuartos"], [6, "Final"], [7, "Campeón"]],
jugadorSub: (asis, anios) => `${asis ? "Asistencias" : "Goles"} en ${anios.length > 1 ? "los Mundiales" : "el Mundial"} de ${lista(anios.map(String))}`,
sinRegistro: anio => `Sin registro antes de ${anio}`,
golDe: n => `Gol de ${n}`, asistenciaDe: n => `Asistencia de ${n}`,
kpisAsis: (ed, asis, jugadores, sin, no) => [["Asistencias", n0(asis), ed === "todos" ? `De ${dpt.fut_asi_ini} a ${dpt.fut_mund_ult}` : `En ${ed}`],
["Jugadores", n0(jugadores), "Dieron al menos una"], ["Goles sin asistencia", n0(sin), "De jugada, sin una registrada"],
["De penal o en contra", n0(no), "No llevan asistencia"]],
kpisGoles: (ed, goles, jugadores, penal, contra) => [["Goles de la Argentina", n0(goles), ed === "todos" ? `De ${dpt.fut_mund_ini} a ${dpt.fut_mund_ult}` : `En ${ed}`],
["Jugadores", n0(jugadores), "Hicieron al menos uno"], ["De penal", n0(penal), "Sin las definiciones"],
["En contra", n0(contra), "De un jugador rival"]],
claveAsis: () => `asistencias de ${dpt.fut_asi_1}, el que más dio desde ${dpt.fut_asi_ini}`,
mundGrupo: "Los Mundiales, del primero al último",
mundKpis: (ganadas, perdidas) => [["Mundiales jugados", n0(dpt.fut_jugados), `De los ${n0(dpt.fut_mundiales)} que hubo`],
["Finales jugadas", n0(ganadas + perdidas), `Ganó ${n0(ganadas)} ${yE(`perdió ${n0(perdidas)}`)}`],
["Partidos", n0(dpt.fut_pj), `De ${dpt.fut_mund_ini} a ${dpt.fut_mund_ult}`], ["Goles a favor", n0(dpt.fut_gf), `Y ${n0(dpt.fut_gc)} en contra`]],
goleadorEtq: (d, asis) => `${d.nombre}: ${asis ? plural(d.n, "asistencia", "asistencias") : plural(d.n, "gol", "goles")}${d.penal ? `, ${n0(d.penal)} de penal` : ""}`,
verJugadores: n => `Ver a los ${n0(n)} jugadores`,
sinAsis: "Ningún gol de la Argentina en ese Mundial tiene una asistencia registrada.", sinGoles: "La Argentina no hizo goles en ese Mundial.",
enMundiales: anios => anios.length > 1 ? `En ${n0(anios.length)} Mundiales` : `Mundial ${anios[0]}`,
rivalSub: d => `${plural(d.partidos, "partido", "partidos")}, ${L.entre(d.primero, d.ultimo)}`,
difGol: "Diferencia de gol",
ultimosPartidos: n => n > 5 ? "Los últimos cinco partidos" : n > 1 ? "Los partidos" : "El partido",
sinPartidos: "No hay partidos de ese torneo.", verRivales: n => `Ver los ${n0(n)} rivales`,
rivalEtq: d => `${d.rival}: ${plural(d.partidos, "partido", "partidos")}, ${plural(d.ganados, "ganado", "ganados")}, ${plural(d.empatados, "empatado", "empatados")} ${yE(plural(d.perdidos, "perdido", "perdidos"))}`,
ganoN: n => `Ganó ${n0(n)}`,
prueba: r => mayus([r.prueba !== r.deporte ? r.prueba : "", {"Hombres": "varones", "Mujeres": "mujeres", "Mixto": "mixto"}[r.categoria]].filter(Boolean).join(", ") || r.deporte),
plantel: n => `Plantel de ${n0(n)}`,
medallaDe: m => `Medalla de ${m}. `,
cuentaMedallas: ms => lista(ms.map(([m, n]) => `${n0(n)} de ${m}`)),
medallasSub: (n, cuenta) => `${plural(n, "medalla", "medallas")}: ${cuenta}`,
sinMedallas: "Sin medallas", sinMedallasElegido: "Sin medallas para lo elegido", sinMedallasMin: "sin medallas",
atletasTit: "Atletas",
olimGrupo: "Los Juegos Olímpicos, del primero al último",
olimEn: dep => dep === "todos" ? "En todos los deportes" : `En ${inicialMin(dep)}`,
olimKpi: (dep, n, participo) => dep === "todos" ? ["Deportes con medalla", n0(n), `De ${dpt.olim_ini} a ${dpt.olim_ult}`]
: ["Juegos con medalla", n0(n), `De los ${n0(participo)} en los que participó`],
mtEtq: (d, ms) => `${d.deportista}, ${inicialMin(d.deportes)}: ${plural(d.medallas, "medalla", "medallas")}, ${lista(ms.map(x => `${x.m} en ${x.anio}`))}`,
mtVacio: "Nadie ganó dos medallas o más en ese deporte.", verDeportistas: n => `Ver a los ${n0(n)} deportistas`,
deporteSub: (d, cuenta) => `${plural(d.medallas, "medalla", "medallas")}, ${L.entre(d.primera, d.ultima)}: ${cuenta}`,
deporteEtq: (d, cuenta) => `${d.deporte}: ${plural(d.medallas, "medalla", "medallas")}, ${cuenta}`,
verDeportes: n => `Ver los ${n0(n)} deportes`,
dpcDeporte: d => `${d.deporte}, ${d.desde} a ${d.hasta}`,
dpcEtq: d => `${d.deportista}, ${inicialMin(d.deporte)}, ${d.desde} a ${d.hasta}: ${d.destacada}`,
dpcVacio: "No hay candidatas.", verCandidatas: n => `Ver a las ${n0(n)} candidatas`,
medallasOlimpicas: "Medallas olímpicas", fuente: "Fuente: ",
};
const ESCUDOS = {"All Boys": "all-boys", "Almagro": "almagro", "Argentino de Quilmes": "argentino-de-quilmes", "Argentino del Sud": "argentino-del-sud", "Argentinos Juniors": "argentinos-juniors", "Arsenal": "arsenal", "Atlanta": "atlanta", "Atlético Palermo": "atletico-palermo", "Atlético Tucumán": "atletico-tucuman", "Atlético de Rafaela": "atletico-de-rafaela", "Banfield": "banfield", "Barracas Central": "barracas-central", "Belgrano Athletic": "belgrano-athletic", "Belgrano de Córdoba": "belgrano-de-cordoba", "Boca Juniors": "boca-juniors", "Central Córdoba de Santiago del Estero": "central-cordoba-de-santiago-del-estero", "Chacarita Juniors": "chacarita-juniors", "Chaco For Ever": "chaco-for-ever", "Colegiales": "colegiales", "Colón": "colon", "Defensa y Justicia": "defensa-y-justicia", "Defensores de Belgrano": "defensores-de-belgrano", "Deportivo Español": "deportivo-espanol", "Deportivo Madryn": "deportivo-madryn", "Deportivo Mandiyú": "deportivo-mandiyu", "Deportivo Riestra": "deportivo-riestra", "El Porvenir": "el-porvenir", "Estudiantes de Buenos Aires": "estudiantes-de-buenos-aires", "Estudiantes de La Plata": "estudiantes-de-la-plata", "Estudiantes de Río Cuarto": "estudiantes-de-rio-cuarto", "Estudiantil Porteño": "estudiantil-porteno", "Excursionistas": "excursionistas", "Ferro Carril Oeste": "ferro-carril-oeste", "Gimnasia y Esgrima La Plata": "gimnasia-y-esgrima-la-plata", "Gimnasia y Esgrima de Jujuy": "gimnasia-y-esgrima-de-jujuy", "Gimnasia y Esgrima de Mendoza": "gimnasia-y-esgrima-de-mendoza", "Godoy Cruz": "godoy-cruz", "Huracán": "huracan", "Independiente": "independiente", "Independiente Rivadavia": "independiente-rivadavia", "Instituto": "instituto", "Lanús": "lanus", "Lomas Athletic": "lomas-athletic", "Los Andes": "los-andes", "Newell's Old Boys": "newell-s-old-boys", "Nueva Chicago": "nueva-chicago", "Olimpo": "olimpo", "Patronato": "patronato", "Platense": "platense", "Porteño": "porteno", "Quilmes": "quilmes", "Racing Club": "racing-club", "Racing de Córdoba": "racing-de-cordoba", "River Plate": "river-plate", "Rosario Central": "rosario-central", "San Fernando": "san-fernando", "San Isidro": "san-isidro", "San Lorenzo": "san-lorenzo", "San Lorenzo de Mar del Plata": "san-lorenzo-de-mar-del-plata", "San Martín de San Juan": "san-martin-de-san-juan", "San Martín de Tucumán": "san-martin-de-tucuman", "Sarmiento de Junín": "sarmiento-de-junin", "Sportivo Barracas": "sportivo-barracas", "Sportivo Buenos Aires": "sportivo-buenos-aires", "Sportivo Palermo": "sportivo-palermo", "Talleres de Córdoba": "talleres-de-cordoba", "Talleres de Remedios de Escalada": "talleres-de-remedios-de-escalada", "Temperley": "temperley", "Tigre": "tigre", "Unión de Santa Fe": "union-de-santa-fe", "Vélez Sarsfield": "velez-sarsfield"};
const iniciales = n => n.replace(/['’.]/g, "").split(/[\s-]+/).filter(p => p && !/^(de|del|la|las|los|el|y)$/i.test(p)).slice(0, 2)
.map(p => p[0]).join("").toUpperCase();
const escudo = (club, lado = 28) => ESCUDOS[club]
? `<img class="esc" src="${RAIZ}datos/escudos/${ESCUDOS[club]}.png" style="--lado:${lado}px" width="${lado}" height="${lado}" alt="" decoding="async">`
: `<span class="esc esc-sin" style="--lado:${lado}px" aria-hidden="true">${iniciales(club)}</span>`;
function escudoSvg(g, club, lado) {
if (ESCUDOS[club]) { g.append("image").attr("href", `${RAIZ}datos/escudos/${ESCUDOS[club]}.png`).attr("width", lado).attr("height", lado); return; }
g.append("circle").attr("cx", lado / 2).attr("cy", lado / 2).attr("r", lado / 2).attr("fill", "var(--superficie-3)");
g.append("text").attr("x", lado / 2).attr("y", lado / 2).attr("dy", ".35em").attr("text-anchor", "middle").attr("font-family", "var(--mono)")
.attr("font-size", Math.max(8, Math.round(lado * .38))).attr("font-weight", 600).attr("fill", "var(--muted)").text(iniciales(club));
}
const marcaClub = clave => (g, d, lado) => escudoSvg(g, String(d[clave]).split(" · ")[0], lado);
const CARAS = {"Abel Balbo": "Q318387.webp?v=fb8e80", "Abel Laudonio": "Q318467.webp?v=83f45f", "Adolfo Zumelzú": "Q365224.webp?v=1b44a3", "Agos Alonso": "Q43549585.webp?v=dba4d3", "Agustina Albertario": "Q16145985.webp?v=182161", "Alberto Demiddi": "Q1388188.webp?v=51d995", "Alberto Galateo": "Q2703782.webp?v=bce7a6", "Alberto González": "Q980161.webp?v=49bb4a", "Alberto Lovell": "Q937999.webp?v=fa4e98", "Alberto Tarantini": "Q455135.webp?v=a42d20", "Alberto Zorrilla": "Q175280.webp?v=613867", "Alejandra Gulla": "Q3443329.webp?v=cff5c3", "Alejandro Scopelli": "Q704298.webp?v=0fa4ae", "Alexis Mac Allister": "Q33297140.webp?v=1b42bf", "Alfredo Porzio": "Q2616459.webp?v=e06d9f", "Amado Azar": "Q773630.webp?v=736a52", "Andrés Gazzotti": "Q3444117.webp?v=be930f", "Andrés Nocioni": "Q444027.webp?v=1ff927", "Ariel Ortega": "Q296965.webp?v=4bdcf6", "Arturo Rodríguez": "Q715492.webp?v=45d4f3", "Belén Succi": "Q3304434.webp?v=c07609", "Carla Rebecchi": "Q39091.webp?v=ba12f1", "Carlos Babington": "Q951199.webp?v=bc296c", "Carlos Delfino": "Q278116.webp?v=d0ef7e", "Carlos Enrique Díaz Sáenz Valiente": "Q2842642.webp?v=5b1cf8", "Carlos Espínola": "Q1042890.webp?v=2cc6c7", "Carlos Peucelle": "Q465954.webp?v=d0c8c9", "Carlos Tevez": "Q50600.webp?v=3725bb", "Carmelo Robledo": "Q2729579.webp?v=15e881", "Cecilia Carranza": "Q5056415.webp?v=6234b4", "Cecilia Rognoni": "Q3306639.webp?v=77a62d", "Claudia Burkart": "Q3304882.webp?v=21be58", "Claudio Caniggia": "Q270890.webp?v=241551", "Claudio López": "Q295883.webp?v=9f2fde", "Cristian Romero": "Q28058687.webp?v=a5832d", "Daniel Bertoni": "Q446923.webp?v=845614", "Daniel Passarella": "Q15802.webp?v=490e3a", "Delfina Merino": "Q2380635.webp?v=496364", "Delfo Cabrera": "Q454097.webp?v=ce18b2", "Diego Maradona": "Q17515.webp?v=406f13", "Diego Milito": "Q76089.webp?v=ea1129", "Diego Simeone": "Q258115.webp?v=34ddb6", "Eduardo Guerrero": "Q1290991.webp?v=c13491", "Enrique Wolff": "Q2628034.webp?v=10485f", "Enzo Fernández": "Q96105248.webp?v=347cd8", "Ermindo Onega": "Q1355956.webp?v=b6f0d4", "Esteban Cambiasso": "Q192122.webp?v=a785a4", "Eugenia Trinchinetti": "Q26131309.webp?v=f7bab2", "Ezequiel Lavezzi": "Q275415.webp?v=c53ac4", "Fabricio Oberto": "Q364321.webp?v=06fbec", "Facundo Medina": "Q28056787.webp?v=77f710", "Fernando Redondo": "Q295456.webp?v=5be640", "Francisco Varallo": "Q10131.webp?v=37ae30", "Gabriel Batistuta": "Q170376.webp?v=1da63e", "Gabriel Heinze": "Q63659.webp?v=a7bd2e", "Gabriel Mercado": "Q1372491.webp?v=1463b2", "Gabriela Sabatini": "Q105868.webp?v=144368", "Georgina Bardach": "Q432705.webp?v=26cd9b", "Giovani Lo Celso": "Q20743436.webp?v=cfdf07", "Gonzalo Higuaín": "Q483846.webp?v=66c01c", "Gonzalo Montiel": "Q26255087.webp?v=001747", "Guillermo Stábile": "Q309645.webp?v=559ada", "Hernán Crespo": "Q160206.webp?v=b9e1a5", "Humberto Selvetti": "Q325715.webp?v=8e90f6", "Héctor Enrique": "Q516743.webp?v=a3a621", "Héctor Méndez": "Q302035.webp?v=6d7b0a", "Héctor Yazalde": "Q375280.webp?v=3c9dad", "Inés Arrondo": "Q468349.webp?v=60ed2a", "Javier Frana": "Q1365315.webp?v=22f79e", "Javier Mascherano": "Q161571.webp?v=df2fee", "Javier Saviola": "Q186071.webp?v=99d221", "Javier Zanetti": "Q52876.webp?v=cd47fa", "Jeanette Campbell": "Q1042850.webp?v=ad0b0d", "Jorge Burruchaga": "Q313774.webp?v=6719e3", "Jorge Solari": "Q593389.webp?v=fc9052", "Jorge Valdano": "Q298305.webp?v=545989", "José Chamot": "Q350279.webp?v=ecb3c2", "José Luis Brown": "Q721998.webp?v=67b44b", "José Luis Cuciuffo": "Q541353.webp?v=cac5e1", "José Manuel López": "Q104903216.webp?v=863028", "José Sanfilippo": "Q552610.webp?v=705ff7", "José Torres Gil": "Q59747209.webp?v=31cb4b", "Juan Carlos Zabala": "Q505737.webp?v=162473", "Juan Esteban Curuchet": "Q717237.webp?v=ea7765", "Juan Martín del Potro": "Q180535.webp?v=0f47ca", "Juan Miles": "Q1806559.webp?v=a8494c", "Juan Pablo Sorín": "Q220746.webp?v=c87fb1", "Juan Román Riquelme": "Q192965.webp?v=268eee", "Juan Sebastián Verón": "Q46502.webp?v=02493a", "Julieta Jankunas": "Q26131321.webp?v=3333e5", "Julio Olarticoechea": "Q516892.webp?v=a3d364", "Julio Sieburger": "Q2918661.webp?v=f3332b", "Julián Álvarez": "Q59381180.webp?v=aee058", "Lautaro Martínez": "Q21484126.webp?v=d485df", "Leo Gutiérrez": "Q2453855.webp?v=f3d502", "Leopoldo Luque": "Q372086.webp?v=2d47ea", "Lionel Messi": "Q615.webp?v=4ebaaa", "Lisandro Martínez": "Q30881092.webp?v=236ac4", "Luciana Aymar": "Q271360.webp?v=c064f9", "Luis Artime": "Q690387.webp?v=32e1c9", "Luis Brunetto": "Q925816.webp?v=68956d", "Luis Monti": "Q315333.webp?v=800707", "Luis Scola": "Q314071.webp?v=2dc9b0", "Magdalena Aicega": "Q3435327.webp?v=0544c5", "Majo Granatto": "Q26131294.webp?v=e00a48", "Manu Ginóbili": "Q213132.webp?v=992d56", "Manuel Andrada": "Q941453.webp?v=3df57b", "Marcos Rojo": "Q507890.webp?v=bb7c09", "Mariela Antoniska": "Q3304859.webp?v=044d1b", "Mario Evaristo": "Q553564.webp?v=e5bdfe", "Mario Kempes": "Q180649.webp?v=769941", "Martín Demichelis": "Q150947.webp?v=80dcf8", "Martín Palermo": "Q208436.webp?v=7a98ff", "Mauro Cía": "Q3366482.webp?v=37abd4", "Maxi Rodríguez": "Q190929.webp?v=285a95", "Mercedes Margalot": "Q3306645.webp?v=2606fd", "Miguel Ángel Brindisi": "Q727597.webp?v=d465b7", "Nahuel Molina": "Q22082590.webp?v=200ff7", "Nicolás Burdisso": "Q205188.webp?v=2df472", "Nicolás González": "Q43381082.webp?v=3474e3", "Nicolás Otamendi": "Q182063.webp?v=2a8a10", "Noel Barrionuevo": "Q2940770.webp?v=ce93b0", "Noemí Simonetto de Portela": "Q264689.webp?v=f263de", "Norberto Menéndez": "Q1270002.webp?v=50a249", "Omar Larrosa": "Q709739.webp?v=934ad3", "Oreste Corbatta": "Q570277.webp?v=3f2b26", "Oscar Ortiz": "Q561402.webp?v=5eef73", "Oscar Ruggeri": "Q346942.webp?v=9c536c", "Osvaldo Ardiles": "Q310373.webp?v=0739a8", "Pablo Chacón": "Q5606292.webp?v=1c0d61", "Paola Suárez": "Q229474.webp?v=f58e04", "Pascual Pérez": "Q467350.webp?v=58f1f3", "Patricia Tarabini": "Q258924.webp?v=6dd3ff", "Paula Pareto": "Q2002088.webp?v=b975fe", "Pedro Pasculli": "Q932459.webp?v=55a86b", "Pedro Quartucci": "Q2417167.webp?v=98c56a", "Pedro Troglio": "Q509107.webp?v=3bce11", "Rafael Iglesias": "Q778460.webp?v=f6bea4", "Ramón Díaz": "Q348557.webp?v=469655", "Raúl Landini": "Q1032286.webp?v=9ece89", "Reinaldo Gorno": "Q44067.webp?v=4d0553", "René Houseman": "Q463492.webp?v=350ea9", "Roberto Ayala": "Q189535.webp?v=412cdf", "Roberto Cavanagh": "Q3444078.webp?v=ad86bb", "Roberto Larraz": "Q2602988.webp?v=a5b06e", "Rocío Sánchez Moccia": "Q2283950.webp?v=1a346d", "Rodrigo De Paul": "Q6110670.webp?v=d1576a", "Rosario Luchetti": "Q1819482.webp?v=3250e8", "Rubén Ayala": "Q965364.webp?v=c7b5b5", "Rufino Rodríguez de la Torre": "Q3433606.webp?v=07b0e1", "Santiago Lange": "Q936924.webp?v=e6e4e6", "Sebastián Crismanich": "Q922719.webp?v=9700f3", "Sergio Agüero": "Q119562.webp?v=967833", "Soledad García": "Q2235807.webp?v=26283a", "Tranquilo Capozzo": "Q978765.webp?v=c70319", "Vanina Oneto": "Q3304906.webp?v=f78d7a", "Víctor Avendaño": "Q2740705.webp?v=990487", "Víctor Peralta": "Q2118457.webp?v=285ec4", "Víctor Zalazar": "Q1572227.webp?v=30d58b", "Walter Pérez": "Q555275.webp?v=481109", "Ángel Di María": "Q251683.webp?v=4e48e7", "Éver Banega": "Q19392.webp?v=12cc30", "Óscar Casanovas": "Q2740700.webp?v=51202f"};
const IMAGENES = {"paises": {"Albania": "al", "Alemania": "de", "Alemania Federal": "de", "Angola": "ao", "Arabia Saudita": "sa", "Argelia": "dz", "Argentina": "ar", "Australia": "au", "Austria": "at", "Benín": "bj", "Bielorrusia": "by", "Bolivia": "bo", "Bosnia y Herzegovina": "ba", "Brasil": "br", "Bulgaria": "bg", "Burkina Faso": "bf", "Bélgica": "be", "Cabo Verde": "cv", "Camerún": "cm", "Canadá": "ca", "Cataluña": "es-ct", "Catar": "qa", "Checoslovaquia": "cz", "Chile": "cl", "China": "cn", "Colombia": "co", "Corea del Sur": "kr", "Costa Rica": "cr", "Costa de Marfil": "ci", "Croacia": "hr", "Curazao": "cw", "Dinamarca": "dk", "Ecuador": "ec", "Egipto": "eg", "El Salvador": "sv", "Emiratos Árabes Unidos": "ae", "Escocia": "gb-sct", "Eslovenia": "si", "España": "es", "Estados Unidos": "us", "Estonia": "ee", "Francia": "fr", "Gales": "gb-wls", "Ghana": "gh", "Grecia": "gr", "Guatemala": "gt", "Haití": "ht", "Honduras": "hn", "Hong Kong": "hk", "Hungría": "hu", "India": "in", "Indonesia": "id", "Inglaterra": "gb-eng", "Irak": "iq", "Irlanda": "ie", "Irlanda del Norte": "gb-nir", "Irán": "ir", "Islandia": "is", "Israel": "il", "Italia": "it", "Jamaica": "jm", "Japón": "jp", "Jordania": "jo", "Libia": "ly", "Lituania": "lt", "Marruecos": "ma", "Mauritania": "mr", "México": "mx", "Nicaragua": "ni", "Nigeria": "ng", "Noruega": "no", "Panamá": "pa", "Paraguay": "py", "País Vasco": "es-pv", "Países Bajos": "nl", "Perú": "pe", "Polonia": "pl", "Portugal": "pt", "Puerto Rico": "pr", "Rumania": "ro", "Rusia": "ru", "Serbia": "rs", "Singapur": "sg", "Sudáfrica": "za", "Suecia": "se", "Suiza": "ch", "Trinidad y Tobago": "tt", "Túnez": "tn", "Unión Soviética": "su", "Uruguay": "uy", "Venezuela": "ve", "Yugoslavia": "yu", "Zambia": "zm"}, "sedes": {"París": ["fr"], "Londres": ["gb"], "Amberes": ["be"], "Ámsterdam": ["nl"], "Los Ángeles": ["us"], "Berlín": ["de"], "Helsinki": ["fi"], "Melbourne": ["au"], "Roma": ["it"], "Tokio": ["jp"], "Ciudad de México": ["mx"], "Múnich": ["de"], "Montreal": ["ca"], "Seúl": ["kr"], "Barcelona": ["es"], "Atlanta": ["us"], "Sídney": ["au"], "Atenas": ["gr"], "Pekín": ["cn"], "Río de Janeiro": ["br"], "Corea del Sur y Japón": ["kr", "jp"], "Estados Unidos, México y Canadá": ["us", "mx", "ca"]}, "deportes": {"Boxeo": "boxeo", "Vela": "vela", "Hockey sobre césped": "hockey", "Atletismo": "atletismo", "Tenis": "tenis", "Fútbol": "futbol", "Remo": "remo", "Natación": "natacion", "Polo": "polo", "Básquet": "basquet", "Judo": "artes-marciales", "Halterofilia": "halterofilia", "Vóley": "voley", "Ciclismo BMX estilo libre": "bmx", "Ciclismo de pista": "ciclismo", "Taekwondo": "artes-marciales", "Equitación": "equitacion", "Tiro": "tiro", "Esgrima": "esgrima", "Rugby 7": "rugby", "Pádel": "tenis"}};
const caraDe = n => CARAS[dpt.olim_apodos[n] || n];
const imagen = (clase, src, lado, despues) => `<img class="${clase}" src="${RAIZ}img/${src}" style="--lado:${lado}px" width="${lado}" height="${lado}" alt="" decoding="async"${despues ? ' loading="lazy"' : ""}>`;
const cara = (n, lado = 40, despues) => caraDe(n) ? imagen("cara", `caras/${caraDe(n)}`, lado, despues)
: `<span class="cara cara-sin" style="--lado:${lado}px" aria-hidden="true">${iniciales(n)}</span>`;
const pais = (n, lado = 28) => IMAGENES.paises[n] ? imagen("bandera-r", `paises/${IMAGENES.paises[n]}.svg`, lado)
: `<span class="esc esc-sin" style="--lado:${lado}px" aria-hidden="true">${iniciales(n)}</span>`;
const sedeIso = s => IMAGENES.sedes[s] || [IMAGENES.paises[s]].filter(Boolean);
const sedes = (s, lado = 20) => {
const isos = sedeIso(s), m = isos.length > 1 ? Math.round(lado * .56) : lado;
return `<span class="dep-sedes${isos.length > 1 ? " dep-varias" : ""}" style="--lado:${lado}px">${isos.map(iso => imagen("bandera-r", `paises/${iso}.svg`, m)).join("")}</span>`;
};
const emoji = (archivo, lado = 28) => imagen("emo", `emojis/${archivo}.webp`, lado);
const emojiDep = (d, lado) => emoji(IMAGENES.deportes[d], lado);
function redondaSvg(g, src, lado) {
const id = `red${++nRecorte}`;
g.append("clipPath").attr("id", id).append("circle").attr("cx", lado / 2).attr("cy", lado / 2).attr("r", lado / 2);
g.append("image").attr("href", `${RAIZ}img/${src}`).attr("width", lado).attr("height", lado).attr("clip-path", `url(#${id})`);
g.append("circle").attr("cx", lado / 2).attr("cy", lado / 2).attr("r", lado / 2 - .5).attr("fill", "none").attr("stroke", "var(--borde)");
}
const caraSvg = (g, n, lado) => caraDe(n) ? redondaSvg(g, `caras/${caraDe(n)}`, lado) : escudoSvg(g, n, lado);
const paisSvg = (g, n, lado) => IMAGENES.paises[n] ? redondaSvg(g, `paises/${IMAGENES.paises[n]}.svg`, lado) : escudoSvg(g, n, lado);
const emojiSvg = (g, archivo, lado) => g.append("image").attr("href", `${RAIZ}img/emojis/${archivo}.webp`).attr("width", lado).attr("height", lado);
function sedeSvg(g, s, lado) {
const isos = sedeIso(s), m = isos.length === 1 ? lado : lado * .56;
isos.forEach((iso, i) => redondaSvg(g.append("g").attr("transform", isos.length === 1 ? null :
`translate(${i === 2 ? (lado - m) / 2 : i * (lado - m)},${isos.length === 2 ? (lado - m) / 2 : i === 2 ? lado - m : 0})`), `paises/${iso}.svg`, m));
}
const marcaSede = (g, d, lado) => sedeSvg(g, d.sede, lado);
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
"hc-duelo-nota": `Cuenta todos los partidos de Primera División desde ${dpt.hc_ini}: los del campeonato de cada temporada, con sus ` +
`desempates y finales, las liguillas, las promociones, los torneos promocionales de 1967 y 1968, la Copa de Honor y la Copa de Oro de ` +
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
"olim-medallas-nota": `Las medallas de los deportes por equipos cuentan una vez, como en los medalleros. Antes de ${dpt.olim_ini_oficial}, cuando todavía no existía el Comité Olímpico Argentino, tres atletas argentinos compitieron por su cuenta, uno en cada edición: Olympedia los cuenta como participaciones de la Argentina, y por eso la serie empieza en ${dpt.olim_ini}. Las banderas en gris son las de los Juegos sin medallas. Los Juegos ecuestres de Estocolmo, que en 1956 se hicieron aparte por la cuarentena de caballos de Australia, se suman a Melbourne. En 1980 la Argentina no fue a Moscú. En los Juegos de invierno no ganó medallas.`,
"olim-deportes-nota": `Cada medalla cuenta una vez, aunque la gane un equipo. La tabla tiene cada medalla con su edición, su prueba, quién la ganó y los integrantes de los equipos, como los nombra Olympedia, que marca con "(no jugó)" a quienes estaban en el plantel y no jugaron. Al tocar un deporte se ve cada una de sus medallas.`,
"olim-atletas-nota": `Atletas de la Argentina en cada edición, como los cuenta Olympedia. Los Juegos ecuestres de Estocolmo 1956 se suman a Melbourne.`,
"olim-medallistas-nota": `A diferencia del medallero, acá una medalla de equipo cuenta para cada integrante, como en la tabla de deportistas de Olympedia. ` +
`Como en esa tabla, no cuentan quienes estaban en el plantel y no jugaron. Algunas deportistas van con el nombre con el que se las conoce y no ` +
`con el apodo que usa Olympedia (Luciana Aymar y no Lucha Aymar). Son ${n0(dpt.olim_mt_2)} los deportistas con dos medallas o más.`,
"dep-candidatas-nota": `Son las deportistas que se nombran en los premios argentinos (Olimpia y Konex), en las encuestas y en los premios ` +
`a la mejor del mundo de cada deporte. Cada cifra entra solo si su fuente se pudo abrir y la confirma, y la tabla tiene la dirección de cada una. ` +
`Las medallas olímpicas son las de Olympedia, y una de equipo cuenta para cada integrante. Quedan fuera ` +
`${lista(Object.entries(dpt.dpc_fuera).map(([q, m]) => `${q}, porque ${m}`))}. Ningún dato dice cuál es la mejor: varios premios no existían ` +
`cuando compitieron las primeras. Al tocar una candidata se ven sus marcas con su fuente.`,
"mund-instancia-nota": `Cada columna llega hasta la última instancia que jugó la Selección, y las banderas en gris son las de los Mundiales que no jugó. En 1934 el torneo empezó con partidos de eliminación directa, ` +
`y en 1974 y 1982 la segunda fase se jugó en grupos. La instancia de cada Mundial sale de la FIFA, y los partidos y los goles, de la base de ` +
`resultados internacionales de Mart Jürisoo, de uso libre (CC0). Al tocar un Mundial se ven sus partidos, con los goles y quién los hizo.`,
"mund-partidos-nota": `Como lo cuenta la FIFA, un partido que se definió por penales es un empate, y la definición va aparte, en la tabla. Los goles ` +
`del alargue sí cuentan.`,
"mund-goleadores-nota": `Los goles de cada partido suman su resultado. ${n0(dpt.fut_goles_en_contra)} goles a favor de la Argentina fueron en ` +
`contra, de un jugador rival, y no son de ningún argentino. Las asistencias son las que registra Opta y publica Sporting Life, partido por ` +
`partido, y empiezan en ${dpt.fut_asi_ini}: antes no hay un registro. Son el último pase de un compañero antes del gol, y un gol de penal no ` +
`lleva asistencia. La FIFA las cuenta con otro criterio en algunos partidos: en 2006 le da dos a Javier Saviola y ninguna a Gabriel Heinze. No hay acá una tabla de ` +
`goleadores de la Selección en todos sus partidos, porque la base no tiene a los de todos los amistosos.`,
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
`nombre de entonces. Al elegir un torneo se cuentan solo sus partidos, y al tocar un rival se ven los últimos.`,
});
const OLIM_COLORES = () => [{k: "oro", lab: L.oro, c: css("--sol"), texto: css("--ink")}, {k: "plata", lab: L.plata, c: css("--plata"), texto: css("--ink")},
{k: "bronce", lab: L.bronce, c: css("--bronce"), texto: css("--ink")}];
const olimVerano = () => T.olimpicos_ediciones.filter(r => r.temporada === "verano").map(r => ({...r, periodo: L.periodo(r)}));
const FUT_COLORES = () => [{k: "ganados", lab: L.ganados, c: NAR}, {k: "empatados", lab: L.empatados, c: css("--celeste"), texto: css("--ink")},
{k: "perdidos", lab: L.perdidos, c: css("--plata"), texto: css("--ink")}];
const TITULOS_MIN = 3;
const TEMP_TRAMOS = () => [{k: "puntos_apertura", lab: L.apertura, c: NAR}, {k: "puntos_clausura", lab: L.clausura, c: css("--celeste"), texto: css("--ink")}];
const ZONA_PUNTOS = () => [{k: "de_ganados", lab: L.deGanados, c: NAR}, {k: "de_empates", lab: L.deEmpates, c: css("--celeste"), texto: css("--ink")}];
MED["temp-zonas"] = MED["temp-zonas"] || "A";
const tempUltimos = (t = T.futbol_temporada_partidos) => t.filter(r => r.torneo === dpt.lpf_ut_torneo && String(r.fecha) >= dpt.lpf_ud_desde)
.map(r => ({...r, ganador: r.pasa || (r.goles_local > r.goles_visitante ? r.local : r.goles_visitante > r.goles_local ? r.visitante : null)}));
Object.assign(TABLA_PROPIA, {
"f-temporada-partidos": () => cargarTabla("futbol_temporada_partidos").then(t => tempUltimos(t).map(r => ({día: String(r.fecha), fase: r.fase,
local: r.local, "goles del local": r.goles_local, "goles del visitante": r.goles_visitante, visitante: r.visitante,
penales: r.penales_local != null ? L.penalesTabla(r.penales_local, r.penales_visitante) : "", "cómo terminó": r.como_termino}))),
});
const TIT_TRAMOS = () => [{k: "profesional", lab: L.profesional, c: NAR}, {k: "amateur", lab: L.amateur, c: css("--celeste"), texto: css("--ink")},
{k: "disidente", lab: L.disidente, c: css("--plata"), texto: css("--ink")}];
const TIT_LINEAS = () => [{c: NAR, w: 2.6}, {c: FRI, ct: "--sol-texto", w: 2.6}, {c: css("--celeste"), ct: "--azul-hondo", w: 1.8},
{c: css("--bronce"), ct: "--sol-borde", w: 1.8}, {c: css("--ink"), w: 1.8}, {c: css("--faint"), ct: "--faint-texto", w: 1.8, dash: "5 4"}];
Object.assign(DIB, {
"tit-clubes": conTablas("tit-clubes", ["futbol_titulos_clubes"], a => {
leyenda("tit-clubes-ley", TIT_TRAMOS());
const filas = T.futbol_titulos_clubes.filter(r => r.total >= TITULOS_MIN).map(r => ({...r, codigo_indec: r.club, territorio: r.club}));
const max = d3.max(filas, r => r.total);
apiladasH(G("tit-clubes"), {anim: a, data: filas, claves: TIT_TRAMOS(), sinProv: true, recortar: true, sinValores: true,
izq: angosto => angosto ? 182 : 214, marca: marcaClub("club"),
max, ticks: d3.range(0, max + 1, 10), ejeF: n0, valF: n0, tipF: n0, alFinal: d => n0(d.total), tipExtra: L.tituloEntre, fuerte: () => false});
}),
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
const data = T.futbol_titulos_decadas.map(r => ({...r, anio: r.decada, periodo: L.decada(r.periodo)}));
columnasApiladas(G("tit-decadas"), {anim: a, data, claves, cadaTick: 1, vf: n0, af: n0, l: 28, unidad: L.titulos});
}),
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
.on("pointerenter", (ev, d) => mostrarTip(el, `<b>${d.local} ${d.goles_local} – ${d.goles_visitante} ${d.visitante}</b><br>${L.fase(d.fase)}` +
(d.como_termino === "alargue" ? `<br>${L.conAlargue}` : "") +
(d.penales_local != null ? `<br>${L.penales(d.penales_local, d.penales_visitante)}` : "") + `<br>${d.ganador ? L.gano(d.ganador) : L.empate}`,
centro, ys[filas.indexOf(d)] + 4))
.on("pointerleave", ocultarSiMouse);
}),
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
});
const HC = {v: document.getElementById("hc-tablero")?.dataset.v || "", indice: null, club: {}, a: "Boca Juniors", b: "River Plate", turno: 0};
const hcJson = f => d3.json(`${RAIZ}datos/historial/${f}.json?v=${HC.v}`);
const hcIndice = () => HC.indice ? Promise.resolve(HC.indice)
: (HC.pide ||= hcJson("indice").then(i => (HC.indice = i), err => { HC.pide = null; throw err; }));
const hcPartidos = arch => HC.club[arch] ? Promise.resolve(HC.club[arch]) : hcJson(arch).then(p => (HC.club[arch] = p));
const hcClub = nombre => HC.indice.clubes.find(c => c.nombre === nombre);
const hcFecha = r => r[1] ? L.fecha(r[1], true) : String(r[0]);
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
function hcCabecera(lado, club) {
const c = hcClub(club);
$(`hc-esc-${lado}`).innerHTML = escudo(club, 44);
$(`hc-nom-${lado}`).textContent = club;
$(`hc-desde-${lado}`).textContent = L.hcEnPrimera(c.desde, c.hasta);
$(`hc-${lado}`).value = c.archivo;
}
const hcKpi = (tit, cifra, sub, clase = "") => `<div class="rt-kpi"><p class="rt-k-tit">${tit}</p><p class="rt-k-cifra${clase}">${cifra}</p>` +
`<p class="rt-k-sub">${sub}</p></div>`;
function hcKpis(s) {
const parte = v => L.hcParte(pct(100 * v / s.pj)), ca = L.clubCorto(s.a), cb = L.clubCorto(s.b);
const dif = s.fa - s.fb;
return `<div class="rt-kpis hc-kpis">` +
hcKpi(L.hcPartidos, n0(s.pj), mayus(L.entre(s.desde, s.hasta))) +
hcKpi(L.gano(ca), escudo(s.a, 30) + n0(s.ga), parte(s.ga), " hc-k-esc") +
hcKpi(L.hcEmpates, n0(s.e), parte(s.e)) +
hcKpi(L.gano(cb), escudo(s.b, 30) + n0(s.gb), parte(s.gb), " hc-k-esc") +
hcKpi(L.goles, `${n0(s.fa)}<span class="hc-k-a">${L.hcA}</span>${n0(s.fb)}`,
dif ? L.hcMas(dif > 0 ? ca : cb, Math.abs(dif)) : L.hcMismos) + `</div>`;
}
function hcUltimos(s) {
return s.ps.slice(-7).reverse().map(r => {
const [l, v, gl, gv] = r[3] ? [s.a, s.b, r[4], r[5]] : [s.b, s.a, r[5], r[4]];
const gana = r[6] === "G" ? s.a : r[6] === "P" ? s.b : null, tipo = L.hcTipo[HC.indice.tipos[r[8]]];
return `<li><time${r[1] ? ` datetime="${r[1]}"` : ""}>${hcFecha(r)}</time>` +
`<span class="hc-l${gana === l ? " gana" : ""}">${L.clubCorto(l)}${escudo(l, 20)}</span>` +
`<span class="hc-r">${gl ?? "–"} - ${gv ?? "–"}${tipo ? `<small>${tipo}</small>` : ""}</span>` +
`<span class="hc-v${gana === v ? " gana" : ""}">${escudo(v, 20)}${L.clubCorto(v)}</span></li>`;
}).join("");
}
const hcPartido = (s, r) => {
const [l, v, gl, gv] = r[3] ? [s.a, s.b, r[4], r[5]] : [s.b, s.a, r[5], r[4]];
return {l, v, gl, gv};
};
let hcClips = 0;
function hcSaldo(el, s, anim) {
const angosto = el.clientWidth < 520, n = s.pj;
const C = lienzo(el, angosto ? 230 : 280, {t: 30, r: 6, b: 26, l: 34});
const {g, iw, ih} = C, id = `hc-clip${++hcClips}`;
const pts = [{i: 0, v: 0}, ...s.saldo.map((v, i) => ({i: i + 1, v}))];
const alto = Math.max(3, d3.max(pts, p => p.v)), bajo = Math.max(3, -d3.min(pts, p => p.v));
const x = d3.scaleLinear([0, n], [0, iw]), y = d3.scaleLinear([-bajo - Math.max(2, bajo * .45), alto * 1.25], [ih, 0]);
const defs = C.svg.append("defs");
defs.append("clipPath").attr("id", `${id}a`).append("rect").attr("width", iw).attr("height", y(0));
defs.append("clipPath").attr("id", `${id}b`).append("rect").attr("y", y(0)).attr("width", iw).attr("height", ih - y(0));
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
const fin = pts[pts.length - 1], quien = fin.v > 0 ? s.a : fin.v < 0 ? s.b : null;
dib.append("circle").attr("class", "hc-fin").attr("cx", x(fin.i)).attr("cy", y(fin.v)).attr("r", 4);
const rot = (texto, xp, yp) => {
const t = g.append("text").attr("class", "hc-anot").attr("y", yp).text(texto), w = t.node().getComputedTextLength?.() || 0;
t.attr("x", Math.max(0, Math.min(iw - w, xp - w / 2)));
return {x0: Math.max(0, Math.min(iw - w, xp - w / 2)), w, y: yp};
};
const ocupado = [rot(quien ? `+${n0(Math.abs(fin.v))} ${L.clubCorto(quien)}` : L.hcEmpatados, x(fin.i) - 40, y(fin.v) + (fin.v >= 0 ? -10 : 18))];
[[s.max_a[0], s.iMax, s.a, -10], [s.max_b[0], s.iMin, s.b, 18]].forEach(([m, i, club, dy]) => {
if (!m || i === n - 1) return;
const xp = x(i + 1), yp = y(s.saldo[i]) + dy, txt = L.hcVentaja(L.clubCorto(club), m, s.ps[i][0]);
const choca = ocupado.some(o => Math.abs(o.y - yp) < 16 && xp + 120 > o.x0 && xp - 120 < o.x0 + o.w);
if (!choca) ocupado.push(rot(txt, xp, yp));
});
if (anim) aparecer(dib, 0);
const guia = g.append("line").attr("class", "hc-guia").attr("y1", 0).attr("y2", ih).attr("opacity", 0);
const punto = g.append("circle").attr("class", "hc-fin").attr("r", 4).attr("opacity", 0);
g.append("rect").attr("width", iw).attr("height", ih).attr("fill", "transparent")
.on("pointermove", ev => {
const [mx] = d3.pointer(ev), i = Math.max(1, Math.min(n, Math.round(x.invert(mx)))), r = s.ps[i - 1], v = s.saldo[i - 1];
const p = hcPartido(s, r), tipo = L.hcTipo[HC.indice.tipos[r[8]]];
guia.attr("x1", x(i)).attr("x2", x(i)).attr("opacity", 1);
punto.attr("cx", x(i)).attr("cy", y(v)).attr("opacity", 1);
mostrarTip(el, `<b>${hcFecha(r)}</b><br>${p.l} ${p.gl ?? "–"} - ${p.gv ?? "–"} ${p.v}<br>${L.hcComp[HC.indice.competencias[r[7]]]}` +
(tipo ? `, ${tipo}` : "") + `<br>${L.hcSaldo(v ? L.clubCorto(v > 0 ? s.a : s.b) : null, Math.abs(v))}`,
34 + x(i), 30 + y(v));
})
.on("pointerleave", ev => { guia.attr("opacity", 0); punto.attr("opacity", 0); ocultarSiMouse(ev); });
}
function hcTablero(el, s, anim) {
el.removeAttribute("aria-busy");
if (!s.pj) { el.innerHTML = `<p class="nota">${L.hcNunca(s.a, s.b)}</p>`; return; }
const ca = L.clubCorto(s.a), cb = L.clubCorto(s.b);
el.innerHTML = hcKpis(s) + `<div class="hc-paneles">` +
`<section class="rt-card"><h3 class="rt-card-tit">${L.hcQuien}</h3>` +
`<p class="rt-card-sub">${L.hcQuienSub(s.a, s.b, s.desde)}</p>` +
`<div class="pol-ley hc-ley" aria-hidden="true"><span><i class="hc-sw-a"></i>${L.hcAdelante(ca)}</span><span><i class="hc-sw-b"></i>${L.hcAdelante(cb)}</span></div>` +
`<div class="hc-graf"></div></section>` +
`<section class="rt-card"><h3 class="rt-card-tit">${L.hcUltimos}</h3>` +
`<p class="rt-card-sub">${L.hcUltimosSub}</p><ol class="hc-ultimos">${hcUltimos(s)}</ol></section></div>`;
hcSaldo(el.querySelector(".hc-graf"), s, anim);
}
MED["hc-series"] = MED["hc-series"] || "clasicos";
function hcLista(I) {
const nom = I.clubes.map(c => c.nombre);
const base = MED["hc-series"] === "series" ? I.series : [...I.clasicos].sort((p, q) => p.paridad - q.paridad || q.pj - p.pj);
return base.map(x => {
const [izq, gi, der, gd] = x.ga >= x.gb ? [nom[x.a], x.ga, nom[x.b], x.gb] : [nom[x.b], x.gb, nom[x.a], x.ga];
return {izq, der, gi, gd, e: x.e, pj: x.pj, desde: x.desde};
});
}
const HC_TRAMOS = () => [{k: "gi", lab: L.hcIzq, c: NAR}, {k: "e", lab: L.hcEmpates, c: css("--celeste")},
{k: "gd", lab: L.hcDer, c: css("--plata")}];
function hcVer(a, b) {
HC.a = a; HC.b = b;
cambiarVista("hc-duelo");
const destino = document.getElementById("f-historial-clubes");
destino?.scrollIntoView({behavior: REDUCIR ? "auto" : "smooth", block: "start"});
avisar(L.y(a, b));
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
const nom = c => angosto ? L.clubCorto(c) : c;
s.append("text").attr("class", "etq-fuerte").attr("x", lado + 8).attr("y", lado / 2).attr("dy", ".35em").text(nom(d.izq)).each(function() { recortarEtq(this, medio); });
s.append("text").attr("class", "etq-fuerte").attr("x", w - lado - 8).attr("y", lado / 2).attr("dy", ".35em").attr("text-anchor", "end").text(nom(d.der))
.each(function() { recortarEtq(this, medio); });
const pj = L.hcDesde(d);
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
[[21, 26], [46, 51]].forEach(([y1, y2]) => s.append("line").attr("class", "hc-mitad").attr("x1", w / 2).attr("x2", w / 2).attr("y1", y1).attr("y2", y2));
});
f.attr("tabindex", 0).attr("role", "button").attr("aria-label", d => L.hcVer(d))
.on("keydown", (ev, d) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); hcVer(d.izq, d.der); } });
f.append("rect").attr("class", "hc-foco").attr("x", 1).attr("y", -2).attr("width", w - 2).attr("height", alto - 2).attr("rx", 4)
.attr("fill", "transparent").style("cursor", "pointer")
.on("pointerenter", (ev, d) => mostrarTip(el, `<b>${L.y(d.izq, d.der)}</b><br>${L.hcDesde(d)}<br>${L.hcCuenta(d)}<br>${L.hcToca}`, w / 2, filas.indexOf(d) * alto + 4))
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
document.getElementById("hc-cambiar")?.addEventListener("click", () => { [HC.a, HC.b] = [HC.b, HC.a]; cambiarVista("hc-duelo"); avisar(L.y(HC.a, HC.b)); });
Object.assign(TABLA_PROPIA, {
"f-historial-clubes": () => hcIndice().then(() => hcPartidos(hcClub(HC.a).archivo)).then(filas => {
const s = hcDuelo(HC.a, HC.b, filas);
return s.ps.map(r => { const p = hcPartido(s, r); return {temporada: r[0], fecha: r[1], local: p.l, "goles del local": p.gl ?? "",
"goles del visitante": p.gv ?? "", visitante: p.v, competencia: L.hcComp[HC.indice.competencias[r[7]]], partido: L.hcTipoTabla[HC.indice.tipos[r[8]]]}; });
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
$t("hc-duelo").textContent = L.historial(s);
}).catch(() => { if (yo === HC.turno) sinDatos(el, tr("No se pudieron cargar los datos. Probá recargar la página.")); });
},
"hc-series": a => {
leyenda("hc-series-ley", HC_TRAMOS());
const el = G("hc-series"); if (!el) return;
if (!el.querySelector("svg")) esperando(el);
hcIndice().then(I => hcSeries(el, I, a)).catch(() => sinDatos(el, tr("No se pudieron cargar los datos. Probá recargar la página.")));
},
});
const DEP_ANCHO = 760, DEP_FILAS = 10;
const DEP = {};
const SIGNO = '<svg class="dep-signo" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
Object.entries({"olim-medalla": "todas", "olim-deporte": "todos", "olim-mt-orden": "medallas", "olim-mt-deporte": "todos", "mund-que": "goles",
"mund-edicion": "todos", "sel-torneo": "todos"}).forEach(([k, v]) => { MED[k] = MED[k] || v; });
const opciones = (id, pares) => {
const s = document.getElementById(id);
if (s && s.options.length === 1) pares.forEach(([v, t]) => s.add(new Option(t, v)));
return s;
};
const depVisibles = (filas, valor) => {
if (filas.length <= DEP_FILAS) return filas.length;
const corte = valor(filas[DEP_FILAS - 1]), con = filas.filter(d => valor(d) >= corte).length;
return con <= DEP_FILAS + 4 ? con : DEP_FILAS;
};
const DEP_OUT = "cubic-bezier(.23,1,.32,1)";
const depEntra = p => p.animate(REDUCIR ? [{opacity: 0}, {opacity: 1}] : [{opacity: 0, transform: "translateY(4px)"}, {opacity: 1, transform: "none"}],
{duration: 200, easing: DEP_OUT});
function depAcordeon(li, b, html, quieto) {
const buscar = () => li.querySelector(".dep-acordeon:not(.dep-cierra)"), abierto = buscar();
b.setAttribute("aria-expanded", String(!abierto));
if (abierto) {
abierto.classList.add("dep-cierra");
abierto.inert = true;
const a = abierto.animate([{height: `${abierto.offsetHeight}px`, opacity: 1}, {height: "0px", opacity: 0}], {duration: REDUCIR ? 0 : 200, easing: DEP_OUT});
a.finished.finally(() => abierto.remove());
return;
}
li.insertAdjacentHTML("beforeend", `<div class="dep-acordeon"><div class="dep-detalle">${html}</div></div>`);
const caja = buscar();
if (quieto) return;
if (!REDUCIR) caja.animate([{height: "0px"}, {height: `${caja.offsetHeight}px`}], {duration: 250, easing: DEP_OUT});
depEntra(caja.firstElementChild);
}
const depEstado = g => (DEP[g] ||= {clave: null, abiertas: new Set(), todos: false});
const depFoco = el => el.contains(document.activeElement) ? document.activeElement.dataset.k : null;
function depEnlazar(el, o, ancho, foco) {
const est = depEstado(o.g), bs = [...el.querySelectorAll("[data-i]")], det = document.getElementById(`dep-${o.g}`);
const elegir = (i, quieto) => {
const d = o.items[i];
est.clave = o.clave(d);
bs.forEach((b, j) => { b.setAttribute("aria-pressed", String(i === j)); if (o.tiempo) b.tabIndex = i === j ? 0 : -1; });
det.innerHTML = o.panel(d); det.scrollTop = 0;
if (!quieto) { depEntra(det); avisar(o.etiqueta(d)); }
};
bs.forEach((b, i) => {
b.addEventListener("click", () => {
if (ancho) { if (b.getAttribute("aria-pressed") !== "true") elegir(i); return; }
const k = o.clave(o.items[i]);
depAcordeon(b.parentElement, b, o.panel(o.items[i]));
if (est.abiertas.has(k)) est.abiertas.delete(k); else est.abiertas.add(k);
});
if (ancho && o.tiempo) b.addEventListener("keydown", ev => {
const j = {ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: bs.length - 1}[ev.key];
if (j == null || !bs[j]) return;
ev.preventDefault(); elegir(j, true); bs[j].focus();
});
});
if (!ancho) bs.forEach((b, i) => { if (est.abiertas.has(o.clave(o.items[i]))) depAcordeon(b.parentElement, b, o.panel(o.items[i]), true); });
if (foco != null) bs.find(b => b.dataset.k === foco)?.focus({preventScroll: true});
const f = el.closest(".ficha"), bi = f?.querySelector(".accion.imagen");
el.paraImagen = o.imagen;
if (bi) bi.hidden = !fuenteImagen(f);
}
const depAtrib = (o, ancho, i, elegido) => `type="button" data-i="${i}" data-k="${esc(String(o.clave(o.items[i])))}" aria-label="${esc(o.etiqueta(o.items[i]))}" ` +
(ancho ? `aria-pressed="${elegido}" aria-controls="dep-${o.g}"` : 'aria-expanded="false"');
function depLista(el, o, anim) {
const est = depEstado(o.g), ancho = el.clientWidth >= DEP_ANCHO, todas = o.items, foco = depFoco(el);
el.removeAttribute("aria-busy");
el.classList.toggle("dep-entra", !!anim);
if (!todas.length) { el.innerHTML = (o.kpis || "") + `<p class="rt-nada">${o.vacio}</p>`; el.paraImagen = null; return; }
const ven = est.todos ? todas.length : depVisibles(todas, o.valor);
o = {...o, items: todas.slice(0, ven)};
if (!o.items.some(d => o.clave(d) === est.clave)) est.clave = null;
const i0 = est.clave == null ? 0 : o.items.findIndex(d => o.clave(d) === est.clave);
const ley = o.claves ? `<div class="pol-ley" aria-hidden="true">${o.claves.map(k => `<span><i style="background:${k.c}"></i>${k.lab}</span>`).join("")}</div>` : "";
el.innerHTML = (o.kpis || "") + ley + `<div${ancho ? ' class="dep-con-panel"' : ""}><div class="dep-lado"><ol class="dep-lista ${o.clase || ""}">` +
o.items.map((d, i) => `<li style="--i:${Math.min(i, 9)}"><button ${depAtrib(o, ancho, i, i === i0)}>${o.fila(d)}${ancho ? "" : SIGNO}</button></li>`).join("") + "</ol>" +
(todas.length > ven || (est.todos && depVisibles(todas, o.valor) < todas.length)
? `<button type="button" class="boton chico dep-mas" aria-expanded="${est.todos}">${est.todos ? tr("Ver menos") : o.todos}</button>` : "") + "</div>" +
(ancho ? `<section class="rt-card dep-detalle" id="dep-${o.g}" tabindex="0" aria-label="${esc(L.detalleLista)}">${o.panel(o.items[i0])}</section>` : "") + "</div>";
el.querySelector(".dep-mas")?.addEventListener("click", () => {
est.todos = !est.todos;
cambiarVista(o.g, () => { DIB[o.g](false); el.querySelector(est.todos ? `[data-i="${ven}"]` : ".dep-mas")?.focus({preventScroll: est.todos}); });
});
depEnlazar(el, o, ancho, foco);
}
function depTiempo(el, o, anim) {
const est = depEstado(o.g), w = el.clientWidth, ancho = w >= DEP_ANCHO, foco = depFoco(el);
o = {...o, tiempo: true, items: ancho ? o.items : [...o.items].reverse()};
el.removeAttribute("aria-busy");
el.classList.toggle("dep-entra", !!anim);
const i0 = Math.max(0, o.items.findIndex(d => o.clave(d) === (est.clave ?? o.inicial)));
if (ancho) {
const n = o.items.length, lado = Math.min(30, Math.floor((w - (o.niveles ? 92 : 0)) / n) - 8);
el.innerHTML = (o.kpis || "") + `<div class="dep-tiempo${o.niveles ? " dep-con-niveles" : ""}" style="--n:${n};--alto:${o.alto(lado)}px">${o.niveles || ""}` +
`<div class="dep-eds" role="group" aria-label="${esc(o.grupo)}">` + o.items.map((d, i) => `<button class="dep-ed" style="--i:${i}" tabindex="${i === i0 ? 0 : -1}" ` +
`${depAtrib(o, true, i, i === i0)}><span class="dep-pila">${o.columna(d, lado)}</span><span class="dep-pie">${o.pie(d, Math.min(20, lado))}</span></button>`).join("") + "</div></div>" +
`<section class="rt-card dep-detalle dep-abajo" id="dep-${o.g}" aria-label="${esc(L.detalleEdicion)}">${o.panel(o.items[i0])}</section>`;
} else {
el.innerHTML = (o.kpis || "") + '<ol class="dep-lista dep-filas">' + o.items.map((d, i) =>
`<li style="--i:${Math.min(i, 9)}"><button ${depAtrib(o, false, i)}>${o.fila(d)}${SIGNO}</button></li>`).join("") + "</ol>";
}
depEnlazar(el, o, ancho, foco);
}
const depKpis = ks => `<div class="rt-kpis dep-kpis">${ks.map(k => hcKpi(...k)).join("")}</div>`;
const depCab = (marca, tit, sub) => `<div class="dep-cab">${marca}<div><h3>${tit}</h3><p>${sub}</p></div></div>`;
const depDatos = ds => `<dl class="rt-f-datos">${ds.map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
const barra = (d, claves, max) => `<span class="rt-b-barra dep-tramos">${claves.filter(k => d[k.k]).map(k => `<i style="width:${(100 * d[k.k] / max).toFixed(2)}%;background:${k.c}"></i>`).join("")}</span>`;
const fechaCorta = (f, conAnio) => L.fecha(String(f), conAnio);
const mundPartidos = anio => T.futbol_seleccion_partidos.filter(r => r.torneo === "Copa del Mundo" && r.anio === anio);
const golesDe = p => T.futbol_mundiales_goles.filter(g => g.fecha === p.fecha && g.rival === p.rival);
const golesPartido = p => d3.groups(golesDe(p), g => g.goleador || g.en_contra_de).map(([n, gs]) => {
const min = gs.map(g => L.minuto(g.minuto, g.penal === "sí")).join(", ");
return gs[0].goleador ? `<li>${cara(n, 22)}<span>${esc(n)} <b>${min}</b></span></li>` : `<li>${pais(p.rival, 22)}<span>${L.enContraDe(esc(n))} <b>${min}</b></span></li>`;
}).join("");
const partidoCarta = p => `<li class="dep-partido"><p class="dep-p-cab"><time datetime="${p.fecha}">${fechaCorta(p.fecha)}</time>` +
`<span>${L.resultado(p)}</span></p><p class="dep-p-res">${pais("Argentina", 24)}<b>${p.goles_argentina} - ${p.goles_rival}</b>${pais(p.rival, 24)}<span>${esc(L.pais(p.rival))}</span></p>` +
`${p.goles_argentina ? `<ul class="dep-p-goles">${golesPartido(p)}</ul>` : ""}</li>`;
function mundPanel(d) {
const marca = `<span class="dep-cab-marca">${d.instancia === "campeon" ? emoji("copa", 48) : sedes(d.sede, 40)}</span>`, tit = esc(L.periodo(d));
if (!d.partidos) return depCab(marca, tit, L.noFue[d.instancia]);
const quienes = d.goleador ? `. ${esc(L.goleadores(d))}` : "";
return depCab(marca, tit, `<strong>${L.instancia(d)}</strong>${quienes}${d.nota ? `. ${esc(L.v(d.nota))}` : ""}`) +
depDatos([[L.partidosTit, n0(d.partidos)], [L.ganados, n0(d.ganados)], [L.empatados, n0(d.empatados)], [L.perdidos, n0(d.perdidos)],
[L.golesFavor, n0(d.goles_favor)], [L.golesContra, n0(d.goles_contra)]]) +
`<ol class="dep-cartas">${mundPartidos(d.anio).map(partidoCarta).join("")}</ol>`;
}
const mundColor = d => d.instancia === "campeon" ? "--sol" : d.instancia === "final" ? "--plata" : "--celeste";
const mundMarca = (d, lado) => d.instancia === "campeon" ? emoji("copa", lado) : d.instancia === "final" ? emoji("plata", lado) : "";
const conAsis = () => MED["mund-que"] === "asistencias";
const enEdicion = r => MED["mund-edicion"] === "todos" || String(r.anio) === MED["mund-edicion"];
function mundFilas() {
const a = conAsis(), k = a ? "asistente" : "goleador";
const rs = (a ? T.futbol_mundiales_asistencias : T.futbol_mundiales_goles).filter(r => r[k] && enEdicion(r));
return d3.groups(rs, r => r[k]).map(([nombre, xs]) => ({nombre, n: xs.length, jugada: xs.filter(x => x.penal !== "sí").length, penal: xs.filter(x => x.penal === "sí").length,
anios: [...new Set(xs.map(x => x.anio))]})).sort((p, q) => q.n - p.n || p.anios[0] - q.anios[0] || d3.ascending(p.nombre, q.nombre));
}
const asistenteDe = g => T.futbol_mundiales_asistencias.find(x => x.fecha === g.fecha && x.rival === g.rival && x.goleador === g.goleador && x.minuto === g.minuto)?.asistente;
function jugadorPanel(d) {
const a = conAsis(), goles = T.futbol_mundiales_goles.filter(r => r.goleador === d.nombre && enEdicion(r));
const asis = T.futbol_mundiales_asistencias.filter(r => r.asistente === d.nombre && enEdicion(r));
const ult = d3.max([...goles, ...asis], r => r.anio), sede = Object.fromEntries(dpt.fut_jug_lista);
return depCab(cara(d.nombre, 72), esc(d.nombre), L.jugadorSub(a, d.anios)) +
depDatos([[L.goles, n0(goles.length)], [L.dePenal, n0(goles.filter(g => g.penal === "sí").length)],
[L.asistencias, ult < dpt.fut_asi_ini ? L.sinRegistro(dpt.fut_asi_ini) : n0(asis.length)]]) +
d3.groups(a ? asis : goles, r => r.anio).reverse().map(([anio, rs]) => `<h4>${sedes(sede[anio], 18)}<span>${esc(L.periodo({sede: sede[anio], anio}))}</span><b>${n0(rs.length)}</b></h4><ul class="dep-goles">` +
rs.map(r => {
const de = a ? r.goleador : asistenteDe(r);
return `<li>${pais(r.rival, 24)}<span>${esc(L.pais(r.rival))}${a ? `<small>${cara(de, 18)}${L.golDe(esc(de))}</small>` : r.penal === "sí" ? `<small>${L.dePenal}</small>` :
de ? `<small>${cara(de, 18)}${L.asistenciaDe(esc(de))}</small>` : ""}</span><b>${r.minuto}'</b></li>`;
}).join("") + "</ul>").join("");
}
function mundKpis() {
const ed = MED["mund-edicion"], goles = T.futbol_mundiales_goles.filter(enEdicion), as = T.futbol_mundiales_asistencias.filter(enEdicion), filas = mundFilas();
if (conAsis()) return depKpis(L.kpisAsis(ed, as.filter(r => r.asistente).length, filas.length, as.filter(r => r.sin_asistente === "sin asistencia registrada").length,
as.filter(r => ["penal", "en contra"].includes(r.sin_asistente)).length));
return depKpis(L.kpisGoles(ed, goles.length, filas.length, goles.filter(g => g.penal === "sí").length, goles.filter(g => g.en_contra === "sí").length));
}
function mundClave() {
const c = document.querySelector("#f-mundiales-goleadores .clave"), a = conAsis(), k = CLAVE["f-mundiales-goleadores"];
if (!c) return;
c.querySelector(".num").textContent = a ? n0(dpt.fut_asi_1_n) : k[0];
c.querySelector(".txt").textContent = a ? L.claveAsis() : k[2] || k[1];
}
const TORNEO = {mundial: t => t === "Copa del Mundo", eliminatorias: t => t === "Eliminatorias del Mundial", america: t => t === "Copa América",
amistoso: t => t === "Amistoso", otros: t => !["Copa del Mundo", "Eliminatorias del Mundial", "Copa América", "Amistoso"].includes(t)};
const selPartidos = () => MED["sel-torneo"] === "todos" ? T.futbol_seleccion_partidos : T.futbol_seleccion_partidos.filter(r => TORNEO[MED["sel-torneo"]](r.torneo));
function rivalFilas() {
if (MED["sel-torneo"] === "todos") return T.futbol_seleccion_rivales;
const c = (xs, r) => xs.filter(x => x.resultado === r).length;
return d3.groups(selPartidos(), r => r.rival).map(([rival, xs]) => ({rival, partidos: xs.length, ganados: c(xs, "ganó"), empatados: c(xs, "empató"), perdidos: c(xs, "perdió"),
goles_favor: d3.sum(xs, x => x.goles_argentina), goles_contra: d3.sum(xs, x => x.goles_rival), primero: xs[0].anio, ultimo: xs[xs.length - 1].anio}))
.sort((p, q) => q.partidos - p.partidos || d3.ascending(p.rival, q.rival));
}
function rivalPanel(d) {
const xs = selPartidos().filter(r => r.rival === d.rival), dif = d.goles_favor - d.goles_contra;
return depCab(pais(d.rival, 44), esc(L.pais(d.rival)), L.rivalSub(d)) +
depDatos([[L.ganados, n0(d.ganados)], [L.empatados, n0(d.empatados)], [L.perdidos, n0(d.perdidos)], [L.golesFavor, n0(d.goles_favor)], [L.golesContra, n0(d.goles_contra)],
[L.difGol, (dif > 0 ? "+" : dif < 0 ? "−" : "") + n0(Math.abs(dif))]]) +
`<h4><span>${L.ultimosPartidos(xs.length)}</span></h4><ul class="dep-goles dep-ult">` + xs.slice(-5).reverse().map(p =>
`<li><b>${p.goles_argentina} - ${p.goles_rival}</b><span>${L.resultado(p)}<small>${esc(L.v(p.torneo))}</small></span><time datetime="${p.fecha}">${fechaCorta(p.fecha, true)}</time></li>`).join("") + "</ul>";
}
const MEDALLAS = ["oro", "plata", "bronce"];
const nombreOlim = n => dpt.olim_apodos[n] || n;
const jugaron = r => (r.integrantes ? r.integrantes.split(" · ") : [r.ganador]).filter(n => !n.endsWith("(no jugó)")).map(nombreOlim);
function gente(r) {
const ns = jugaron(r);
const todos = `<ul class="dep-gente">${ns.map(n => `<li>${cara(n, 30, ns.length > 6)}<span>${esc(n)}</span></li>`).join("")}</ul>`;
if (ns.length <= 6) return todos;
const con = ns.filter(caraDe).slice(0, 3);
return `<details class="dep-plantel"><summary><span class="dep-caras">${con.map(n => cara(n, 30)).join("")}</span><span>${L.plantel(ns.length)}</span>${SIGNO}</summary>${todos}</details>`;
}
const medallaCarta = (r, que = "deporte") => `<li class="dep-medalla">${emoji(r.medalla, 36)}<div><p class="dep-m-dep"><span class="solo-lector">${L.medallaDe(r.medalla)}</span>${que === "deporte" ? emojiDep(r.deporte, 20) : sedes(r.sede, 18)}` +
`<b>${esc(que === "deporte" ? L.deporte(r.deporte) : L.periodo(r))}</b></p><p class="dep-m-pru">${esc(L.prueba(r))}</p>${que === "persona" ? "" : gente(r)}</div></li>`;
const olimFiltro = r => (MED["olim-medalla"] === "todas" || r.medalla === MED["olim-medalla"]) && (MED["olim-deporte"] === "todos" || r.deporte === MED["olim-deporte"]);
const olimDe = d => T.olimpicos_medallas.filter(r => r.anio === d.anio && r.temporada === "verano" && olimFiltro(r));
const apiladas = d => olimDe(d).sort((p, q) => MEDALLAS.indexOf(q.medalla) - MEDALLAS.indexOf(p.medalla));
const cuentaMedallas = ms => L.cuentaMedallas(MEDALLAS.map(m => [m, ms.filter(r => r.medalla === m).length]).filter(x => x[1]));
function olimPanel(d) {
const ms = olimDe(d), filtrado = MED["olim-medalla"] !== "todas" || MED["olim-deporte"] !== "todos";
return depCab(`<span class="dep-cab-marca">${sedes(d.sede, 40)}</span>`, esc(L.periodo(d)), ms.length ? L.medallasSub(ms.length, cuentaMedallas(ms)) :
filtrado ? L.sinMedallasElegido : L.sinMedallas) +
depDatos([[L.atletasTit, n0(d.atletas)], [L.varones, n0(d.hombres)], [L.mujeres, n0(d.mujeres)]]) +
(ms.length ? `<ol class="dep-cartas">${ms.map(r => medallaCarta(r)).join("")}</ol>` : "");
}
const medallasDe = n => T.olimpicos_medallas.filter(r => jugaron(r).includes(n));
const enDeporte = d => MED["olim-mt-deporte"] === "todos" || d.deportes.split(" · ").includes(MED["olim-mt-deporte"]);
const mtFilas = () => {
const f = T.olimpicos_medallistas.filter(enDeporte);
return MED["olim-mt-orden"] === "oro" ? [...f].sort((p, q) => q.oro - p.oro || q.plata - p.plata || q.bronce - p.bronce) : f;
};
const mtMedallas = d => d.detalle ? d.detalle.split(" · ").map(x => ({anio: +x.slice(0, 4), m: x.slice(5)})) : [];
const mtPanel = d => depCab(cara(d.deportista, 72), esc(d.deportista), `${emojiDep(d.deportes.split(" · ")[0], 18)} ${esc(L.deportesLista(d.deportes))}`) +
depDatos(MEDALLAS.map(m => [L[m], n0(d[m])])) +
`<ol class="dep-cartas dep-una">${medallasDe(d.deportista).map(r => medallaCarta(r, "persona")).join("")}</ol>`;
const dpcComo = d => ({...d, detalle: d.olimpicas});
const dpcCarta = r => `<li class="dep-medalla">${emoji("medalla", 28)}<div><p class="dep-m-dep"><b>${esc(L.v(r.medida))}</b></p>` +
`<p class="dep-m-pru">${esc(L.v(r.valor))}${r.comparacion ? `. ${esc(L.v(r.comparacion))}` : ""}.</p>` +
`<p class="dep-m-pru">${esc(L.v(r.alcance))}. ${L.fuente}<a href="${esc(r.url)}" rel="noopener">${esc(L.v(r.fuente))}</a></p></div></li>`;
const dpcPanel = d => depCab(cara(d.deportista, 72), esc(d.deportista), `${emojiDep(d.deporte, 18)} ${esc(L.dpcDeporte(d))}`) +
depDatos([[L.medallasOlimpicas, n0(d.medallas)], ...MEDALLAS.map(m => [L[m], n0(d[m])])]) +
`<ol class="dep-cartas dep-una">${T.deportistas_marcas.filter(r => r.deportista === d.deportista).map(dpcCarta).join("")}</ol>`;
const deportePanel = d => depCab(emojiDep(d.deporte, 48), esc(L.deporte(d.deporte)), L.deporteSub(d, cuentaMedallas(T.olimpicos_medallas.filter(r => r.deporte === d.deporte)))) +
`<ol class="dep-cartas dep-una">${T.olimpicos_medallas.filter(r => r.deporte === d.deporte).reverse().map(r => medallaCarta(r, "edicion")).join("")}</ol>`;
const imagenBarras = (filas, nombre, claves, total, marca, izq = 200, rotulo = n => n) => caja => {
const max = d3.max(filas, total);
apiladasH(caja, {anim: false, data: filas.map(d => ({...d, codigo_indec: nombre(d), territorio: rotulo(nombre(d))})), claves, sinProv: true, recortar: true, sinValores: true, izq: () => izq,
marca: (g, d, lado) => marca(g, nombre(d), lado), max, ticks: d3.ticks(0, max, 5).filter(Number.isInteger), ejeF: n0, valF: n0, tipF: n0, alFinal: d => n0(total(d)), fuerte: () => false});
};
const imagenTiempo = (items, alto, izq, pintar, eje) => caja => {
const C = lienzo(caja, alto + 60, {t: 10, r: 4, b: 50, l: izq}), x = d3.scaleBand().domain(items.map(d => d.anio)).range([0, C.iw]).padding(.14), b = x.bandwidth();
if (eje) eje(C.g, C.iw, alto);
const c = C.g.selectAll("g.c").data(items).join("g").attr("transform", d => `translate(${x(d.anio)},0)`);
c.each(function(d) { pintar(d3.select(this), d, b, alto); sedeSvg(d3.select(this).append("g").attr("transform", `translate(${(b - 16) / 2},${alto + 6})`), d.sede, 16); });
c.filter((d, i) => i % 2 === (items.length - 1) % 2).append("text").attr("x", b / 2).attr("y", alto + 40).attr("text-anchor", "middle").attr("font-family", "var(--mono)").attr("font-size", 10.5)
.attr("fill", "var(--muted)").text(d => d.anio);
};
const imagenMedallistas = (filas, deportes) => caja => {
const C = lienzo(caja, filas.length * 50 + 8, {t: 4, r: 4, b: 4, l: 0});
const f = C.g.selectAll("g.f").data(filas).join("g").attr("transform", (d, i) => `translate(0,${i * 50})`);
f.each(function(d) {
const g = d3.select(this);
caraSvg(g.append("g").attr("transform", "translate(0,4)"), d.deportista, 36);
g.append("text").attr("class", "etq-fuerte").attr("x", 48).attr("y", 19).text(d.deportista);
g.append("text").attr("class", "etq-suave").attr("x", 48).attr("y", 36).text(deportes(d));
mtMedallas(d).forEach((m, i) => {
emojiSvg(g.append("g").attr("transform", `translate(${290 + i * 56},0)`), m.m, 28);
g.append("text").attr("x", 304 + i * 56).attr("y", 41).attr("text-anchor", "middle").attr("font-family", "var(--mono)").attr("font-size", 11).attr("fill", "var(--faint-texto)").text(m.anio);
});
});
};
Object.assign(DIB, {
"mund-instancia": conTablas("mund-instancia", ["futbol_mundiales", "futbol_seleccion_partidos", "futbol_mundiales_goles"], a => {
const el = G("mund-instancia"); if (!el) return;
const items = T.futbol_mundiales, perdidas = dpt.fut_finales_perdidas.length, ganadas = dpt.fut_titulos.length;
const cual = d => d.nivel ? L.instancia(d) : L.noFue[d.instancia], alto = 224;
depTiempo(el, {g: "mund-instancia", items, clave: d => d.anio, grupo: L.mundGrupo, alto: () => alto, inicial: dpt.fut_mund_ult,
etiqueta: d => `${L.periodo(d)}: ${cual(d).toLowerCase()}`, panel: mundPanel,
kpis: depKpis(L.mundKpis(ganadas, perdidas)),
niveles: `<div class="dep-niveles" aria-hidden="true">${L.niveles.map(([n, t]) => `<span style="--v:${(n / 7).toFixed(4)}">${t}</span>`).join("")}</div>`,
columna: (d, lado) => d.nivel ? `<span class="dep-col" style="--v:${(d.nivel / 7).toFixed(4)};--c:var(${mundColor(d)})">${mundMarca(d, lado)}</span>` : "",
pie: (d, lado) => `<span class="${d.nivel ? "" : "dep-ausente"}">${sedes(d.sede, lado)}</span><b>${d.anio}</b>`,
fila: d => `<b class="dep-f-anio">${d.anio}</b><span class="${d.nivel ? "" : "dep-ausente"}">${sedes(d.sede, 22)}</span><span class="dep-f-sede">${esc(L.sede(d.sede))}</span>` +
`<span class="dep-f-cual${d.nivel ? "" : " dep-f-no"}">${mundMarca(d, 20)}${cual(d)}</span>`,
imagen: imagenTiempo(items, alto, 84, (g, d, b) => {
if (!d.nivel) return;
const h = alto * d.nivel / 7;
g.append("rect").attr("y", alto - h).attr("width", b).attr("height", h).attr("rx", 3).attr("fill", css(mundColor(d)));
if (d.nivel >= 6) emojiSvg(g.append("g").attr("transform", `translate(${(b - 20) / 2},${alto - h + 4})`), d.instancia === "campeon" ? "copa" : "plata", 20);
}, (g, iw) => L.niveles.forEach(([n, t]) => {
g.append("line").attr("x2", iw).attr("y1", alto - alto * n / 7).attr("y2", alto - alto * n / 7).attr("stroke", "var(--line)");
g.append("text").attr("class", "etq-suave").attr("x", -8).attr("y", alto - alto * n / 7).attr("dy", ".35em").attr("text-anchor", "end").text(t);
}))}, a);
}),
"mund-goleadores": conTablas("mund-goleadores", ["futbol_mundiales_goles", "futbol_mundiales_asistencias"], a => {
const el = G("mund-goleadores"); if (!el) return;
const s = opciones("mund-edicion", dpt.fut_jug_lista.map(([anio, sede]) => [String(anio), L.periodo({sede, anio})])), asis = conAsis();
if (s) [...s.options].forEach(o => { o.disabled = asis && o.value !== "todos" && +o.value < dpt.fut_asi_ini; });
if (asis && s?.selectedOptions[0]?.disabled) { s.value = "todos"; MED["mund-edicion"] = "todos"; }
const filas = mundFilas(), max = d3.max(filas, d => d.n), valor = d => d.n;
const claves = asis ? [{k: "n", lab: L.asistencias, c: NAR}] : [{k: "jugada", lab: L.deJugada, c: NAR}, {k: "penal", lab: L.dePenal, c: css("--celeste")}];
mundClave();
depLista(el, {g: "mund-goleadores", items: filas, clave: d => d.nombre, valor, panel: jugadorPanel, kpis: mundKpis(), claves: asis ? null : claves,
etiqueta: d => L.goleadorEtq(d, asis), todos: L.verJugadores(filas.length),
vacio: asis ? L.sinAsis : L.sinGoles,
fila: d => `${cara(d.nombre, 40)}<span class="rt-b-n">${esc(d.nombre)}</span><span class="rt-b-x">${n0(d.n)}</span>${barra(d, claves, max)}` +
`<span class="rt-b-d">${L.enMundiales(d.anios)}</span>`,
imagen: imagenBarras(filas.slice(0, depVisibles(filas, valor)), d => d.nombre, claves, valor, caraSvg)}, a);
refrescarTabla("f-mundiales-goleadores");
}),
"mund-partidos": conTablas("mund-partidos", ["futbol_mundiales"], a => {
leyenda("mund-partidos-ley", FUT_COLORES());
const data = T.futbol_mundiales.filter(d => d.partidos > 0).map(d => ({...d, periodo: L.periodo(d)}));
columnasApiladas(G("mund-partidos"), {anim: a, data, claves: FUT_COLORES(), cadaTick: 2, vf: n0, af: n0, l: 28, unidad: L.partidos, marca: marcaSede});
}),
"sel-rivales": conTablas("sel-rivales", ["futbol_seleccion_rivales", "futbol_seleccion_partidos"], a => {
const el = G("sel-rivales"); if (!el) return;
leyenda("sel-rivales-ley", FUT_COLORES());
const filas = rivalFilas(), max = d3.max(filas, d => d.partidos), claves = FUT_COLORES(), valor = d => d.partidos;
depLista(el, {g: "sel-rivales", items: filas, clave: d => d.rival, valor, panel: rivalPanel, vacio: L.sinPartidos, todos: L.verRivales(filas.length),
etiqueta: d => L.rivalEtq(d),
fila: d => `${pais(d.rival, 32)}<span class="rt-b-n">${esc(L.pais(d.rival))}</span><span class="rt-b-x">${n0(d.partidos)}</span>${barra(d, claves, max)}<span class="rt-b-d">${L.ganoN(d.ganados)}</span>`,
imagen: imagenBarras(filas.slice(0, depVisibles(filas, valor)), d => d.rival, claves, valor, paisSvg, 170, L.pais)}, a);
refrescarTabla("f-seleccion-rivales");
}),
"olim-medallas": a => {
const el = G("olim-medallas"); if (!el) return;
opciones("olim-deporte", T.olimpicos_deportes.map(d => [d.deporte, L.deporte(d.deporte)]));
const items = olimVerano(), dep = MED["olim-deporte"], ms = T.olimpicos_medallas.filter(r => r.temporada === "verano" && (dep === "todos" || r.deporte === dep));
const con = items.filter(d => olimDe(d).length), est = depEstado("olim-medallas");
if (est.clave != null && !con.some(d => d.anio === est.clave) && (dep !== "todos" || MED["olim-medalla"] !== "todas")) est.clave = null;
depTiempo(el, {g: "olim-medallas", items, clave: d => d.anio, grupo: L.olimGrupo, alto: lado => dpt.olim_max * (lado + 2) + 4,
inicial: con.length ? con[con.length - 1].anio : dpt.olim_ult, panel: olimPanel,
etiqueta: d => { const x = olimDe(d); return `${d.periodo}: ${x.length ? cuentaMedallas(x) : L.sinMedallasMin}`; },
kpis: depKpis([...MEDALLAS.map(m => [L[m], emoji(m, 30) + n0(ms.filter(r => r.medalla === m).length), L.olimEn(dep), " hc-k-esc"]),
L.olimKpi(dep, new Set(ms.map(r => dep === "todos" ? r.deporte : r.anio)).size, items.length)]),
columna: (d, lado) => apiladas(d).map((r, i) => `<span class="dep-ficha" style="--j:${i}">${emoji(r.medalla, lado)}</span>`).join(""),
pie: (d, lado) => `<span class="${olimDe(d).length ? "" : "dep-ausente"}">${sedes(d.sede, lado)}</span><b>${d.anio}</b>`,
fila: d => `<b class="dep-f-anio">${d.anio}</b><span class="${olimDe(d).length ? "" : "dep-ausente"}">${sedes(d.sede, 22)}</span><span class="dep-f-sede">${esc(L.sede(d.sede))}</span>` +
`<span class="dep-f-cual dep-f-med">${apiladas(d).reverse().map(r => emoji(r.medalla, 20)).join("") || `<span class="dep-f-no">${L.sinMedallas}</span>`}</span>`,
imagen: imagenTiempo(items, 24 * dpt.olim_max, 4, (g, d, b, alto) => apiladas(d).forEach((r, i) =>
emojiSvg(g.append("g").attr("transform", `translate(${(b - 21) / 2},${alto - 24 * (i + 1) + 2})`), r.medalla, 21)))}, a);
refrescarTabla("f-olimpicos-medallas");
},
"olim-medallistas": conTablas("olim-medallistas", ["olimpicos_medallistas"], a => {
const el = G("olim-medallistas"); if (!el) return;
opciones("olim-mt-deporte", [...new Set(T.olimpicos_medallistas.flatMap(d => d.deportes.split(" · ")))].sort((p, q) => d3.ascending(L.deporte(p), L.deporte(q))).map(d => [d, L.deporte(d)]));
const filas = mtFilas(), valor = d => MED["olim-mt-orden"] === "oro" ? d.oro * 1e4 + d.plata * 100 + d.bronce : d.medallas;
depLista(el, {g: "olim-medallistas", items: filas, clave: d => d.deportista, valor, panel: mtPanel, clase: "dep-mt",
vacio: L.mtVacio, todos: L.verDeportistas(filas.length),
etiqueta: d => L.mtEtq(d, mtMedallas(d)),
fila: d => `${cara(d.deportista, 44)}<span class="rt-b-n">${esc(d.deportista)}<small>${emojiDep(d.deportes.split(" · ")[0], 16)}${esc(L.deportesJuntos(d.deportes))}</small></span>` +
`<span class="dep-mm">${mtMedallas(d).map(x => `<span>${emoji(x.m, 28)}<small>${x.anio}</small></span>`).join("")}</span>`,
imagen: imagenMedallistas(filas.slice(0, depVisibles(filas, valor)), d => L.deportesJuntos(d.deportes))}, a);
refrescarTabla("f-olimpicos-medallistas");
}),
"dep-candidatas": conTablas("dep-candidatas", ["deportistas_candidatas", "deportistas_marcas"], a => {
const el = G("dep-candidatas"); if (!el) return;
const filas = T.deportistas_candidatas.map(dpcComo), valor = () => 1;
depLista(el, {g: "dep-candidatas", items: filas, clave: d => d.deportista, valor, panel: dpcPanel, clase: "dep-mt",
vacio: L.dpcVacio, todos: L.verCandidatas(filas.length),
etiqueta: d => L.dpcEtq(d),
fila: d => `${cara(d.deportista, 44)}<span class="rt-b-n">${esc(d.deportista)}<small>${emojiDep(d.deporte, 16)}${esc(L.dpcDeporte(d))}</small></span>` +
`<span class="dep-mm">${mtMedallas(d).map(x => `<span>${emoji(x.m, 28)}<small>${x.anio}</small></span>`).join("")}</span>`,
imagen: imagenMedallistas(filas, d => L.dpcDeporte(d))}, a);
refrescarTabla("f-deportistas-candidatas");
}),
"olim-deportes": a => {
const el = G("olim-deportes"); if (!el) return;
leyenda("olim-deportes-ley", OLIM_COLORES());
const filas = T.olimpicos_deportes, max = d3.max(filas, d => d.medallas), claves = OLIM_COLORES(), valor = d => d.medallas;
depLista(el, {g: "olim-deportes", items: filas, clave: d => d.deporte, valor, panel: deportePanel, todos: L.verDeportes(filas.length),
etiqueta: d => L.deporteEtq(d, L.cuentaMedallas(MEDALLAS.filter(m => d[m]).map(m => [m, d[m]]))),
fila: d => `${emojiDep(d.deporte, 34)}<span class="rt-b-n">${esc(L.deporte(d.deporte))}</span><span class="rt-b-x">${n0(d.medallas)}</span>${barra(d, claves, max)}` +
`<span class="rt-b-d">${L.aniosDe(d.primera, d.ultima)}</span>`,
imagen: imagenBarras(filas.slice(0, depVisibles(filas, valor)), d => d.deporte, claves, valor, (g, n, lado) => emojiSvg(g, IMAGENES.deportes[n], lado), 210, L.deporte)}, a);
},
"olim-atletas": a => {
const claves = [{k: "hombres", lab: L.varones, c: NAR}, {k: "mujeres", lab: L.mujeres, c: FRI}];
leyenda("olim-atletas-ley", claves);
columnasApiladas(G("olim-atletas"), {anim: a, data: olimVerano(), claves, cadaTick: 3, vf: n0, af: n0, l: 36, unidad: L.atletas, marca: marcaSede});
},
});
Object.assign(TABLA_PROPIA, {
"f-mundiales-instancia": () => cargarTabla("futbol_mundiales").then(t => t.map(d => ({año: d.anio, sede: d.sede, instancia: d.nivel ? L.instancia(d) : L.noFue[d.instancia], partidos: d.partidos,
ganados: d.ganados, empatados: d.empatados, perdidos: d.perdidos, "goles a favor": d.goles_favor, "goles en contra": d.goles_contra, goleador: d.goleador, "goles del goleador": d.goles_goleador || ""}))),
"f-mundiales-goleadores": () => Promise.all(["futbol_mundiales_goles", "futbol_mundiales_asistencias"].map(cargarTabla)).then(() => mundFilas().map(d => conAsis()
? {jugador: d.nombre, asistencias: d.n, mundiales: L.aniosJuntos(d.anios)} : {jugador: d.nombre, goles: d.n, "de jugada": d.n - d.penal, "de penal": d.penal, mundiales: L.aniosJuntos(d.anios)})),
"f-seleccion-rivales": () => Promise.all(["futbol_seleccion_rivales", "futbol_seleccion_partidos"].map(cargarTabla)).then(() => rivalFilas()),
"f-olimpicos-medallas": () => Promise.all(["olimpicos_ediciones", "olimpicos_medallas"].map(cargarTabla)).then(() => olimVerano().map(d => {
const ms = olimDe(d), de = MED["olim-medalla"] === "todas" ? MEDALLAS : [MED["olim-medalla"]];
return {año: d.anio, sede: d.sede, ...Object.fromEntries(de.map(m => [m, ms.filter(r => r.medalla === m).length])), ...(de.length > 1 ? {medallas: ms.length} : {}),
deportes: [...new Set(ms.map(r => r.deporte))].join(" · "), atletas: d.atletas, varones: d.hombres, mujeres: d.mujeres};
})),
"f-olimpicos-medallistas": () => cargarTabla("olimpicos_medallistas").then(() => mtFilas()),
"f-deportistas-candidatas": () => Promise.all(["deportistas_candidatas", "deportistas_marcas"].map(cargarTabla)).then(() => T.deportistas_marcas.map(r =>
({deportista: r.deportista, medida: r.medida, valor: r.valor, "con qué se compara": r.comparacion, alcance: r.alcance, corte: r.corte, fuente: r.fuente}))),
});
const celda = (marca, t) => `<span class="dep-celda">${marca}${esc(t)}</span>`;
const celdaPersona = t => String(t).split(" · ").map(n => celda(cara(n, 24, true), n)).join(" ");
const celdaEquipo = t => String(t).split(" · ").map(n => caraDe(n) ? celda(cara(n, 24, true), n) : esc(L.persona(n))).join(" · ");
const celdaSede = t => celda(sedes(t, 18), L.sede(t)), celdaDep = t => String(t).split(" · ").filter(Boolean).map(d => celda(emojiDep(d, 20), L.deporte(d))).join(" ");
const celdaMundial = {sede: celdaSede, goleador: celdaPersona};
Object.assign(CELDA_PROPIA, {
"f-mundiales-instancia": celdaMundial, "f-mundiales-partidos": celdaMundial, "f-mundiales-goleadores": {jugador: celdaPersona},
"f-seleccion-rivales": {rival: t => celda(pais(t, 20), L.pais(t))}, "f-olimpicos-medallas": {sede: celdaSede, deportes: celdaDep}, "f-olimpicos-atletas": {sede: celdaSede},
"f-olimpicos-medallistas": {deportista: celdaPersona, deportes: celdaDep}, "f-deportistas-candidatas": {deportista: celdaPersona},
"f-olimpicos-deportes": {deporte: celdaDep, sede: celdaSede, medalla: t => celda(emoji(t, 20), L.v(t)), integrantes: celdaEquipo,
ganador: (t, r) => r.equipo === "sí" ? celda(pais("Argentina", 20), t) : celdaPersona(t)},
});
};
