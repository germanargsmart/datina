// Parte de datina.js que usa solo deportes.html (Deportes): los gráficos y las notas de sus fichas, desde el 12 de diciembre de 2026 (pedido
// del autor: una sección de deportes, que empieza por los Juegos Olímpicos). Como las demás partes (plan técnico, fase 5), acá solo se
// anota: datina.js la corre con parte("deportes") después de todos los gráficos del núcleo. Las interpretaciones (TX) quedan en datina.js,
// porque la lupa las lee en todas las páginas. Las tablas salen de scripts/olimpicos_historia.py (Olympedia), por 02_procesar.py.
window.DATINA_PARTES = window.DATINA_PARTES || {};
window.DATINA_PARTES["deportes"] = () => {
// los textos de los gráficos de esta página (si la página pasa al inglés, scripts/en/partes/deportes.js los reemplaza con las mismas claves)
const L = TXP.deportes = {
  oro: "Oro", plata: "Plata", bronce: "Bronce", varones: "Varones", mujeres: "Mujeres", medallas: "medallas", atletas: "atletas",
  periodo: d => `${d.sede} ${d.anio}`,
  entre: d => d.primera === d.ultima ? `<br>En ${d.primera}` : `<br>De ${d.primera} a ${d.ultima}`,
};
textosParte({
  "olim-medallas-nota": `Las medallas de los deportes por equipos cuentan una vez, como en los medalleros. Antes de ${dpt.olim_ini_oficial}, cuando todavía no existía el Comité Olímpico Argentino, tres atletas argentinos compitieron por su cuenta, uno en cada edición: Olympedia los cuenta como participaciones de la Argentina, y por eso la serie empieza en ${dpt.olim_ini}. Los Juegos ecuestres de Estocolmo, que en 1956 se hicieron aparte por la cuarentena de caballos de Australia, se suman a Melbourne. En 1980 la Argentina no fue a Moscú. En los Juegos de invierno no ganó medallas.`,
  "olim-deportes-nota": `Cada medalla cuenta una vez, aunque la gane un equipo. La tabla tiene cada medalla con su edición, su prueba, quién la ganó y los integrantes de los equipos, como los nombra Olympedia, que marca con "(no jugó)" a quienes estaban en el plantel y no jugaron. Al tocar o pasar sobre una barra se ven el primer y el último año con medalla en ese deporte.`,
  "olim-atletas-nota": `Atletas de la Argentina en cada edición, como los cuenta Olympedia. Los Juegos ecuestres de Estocolmo 1956 se suman a Melbourne.`,
});
const OLIM_COLORES = () => [{k: "oro", lab: L.oro, c: css("--sol"), texto: css("--ink")}, {k: "plata", lab: L.plata, c: css("--plata"), texto: css("--ink")},
  {k: "bronce", lab: L.bronce, c: css("--bronce"), texto: css("--ink")}];
const olimVerano = () => T.olimpicos_ediciones.filter(r => r.temporada === "verano").map(r => ({...r, periodo: L.periodo(r)}));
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
  "olim-atletas": a => {
    const claves = [{k: "hombres", lab: L.varones, c: NAR}, {k: "mujeres", lab: L.mujeres, c: FRI}];
    leyenda("olim-atletas-ley", claves);
    columnasApiladas(G("olim-atletas"), {anim: a, data: olimVerano(), claves, cadaTick: 3, vf: n0, af: n0, l: 36, unidad: L.atletas});
  },
});
};
