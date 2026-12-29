// Las herramientas con programa propio en inglés (docs/roadmap/INGLES.md, 29 de diciembre de 2026): Salud democrática y Mapa de creencias, y las que sigan.
// Su programa corre antes que datina.js y nucleo.js, así que no usa EN: scripts/ingles.py arma un solo archivo por página (sitio/en/partes/<página>.js)
// con esto, los textos de cada programa (scripts/en/herramientas/) y el inglés de sus datos (__DATOS__, de "datos" en textos.json), y lo pide antes que
// ellos. Cada programa pide sus textos con usar(): las mismas claves que en castellano, o la herramienta muestra su aviso de falla. Las claves las
// controla antes scripts/claves_herramientas.mjs, al armar.
window.DATINA_HERR = (() => {
  const DATOS = "__DATOS__", TEXTOS = {}, avisados = new Set();
  const tipo = v => Array.isArray(v) ? "list" : v instanceof RegExp ? "regexp" : typeof v;
  // lo que no coincide entre el castellano (es) y el inglés (en): una clave de más o de menos, otro tipo, otra cantidad, o una función que
  // espera más datos de los que el programa le pasa
  function comparar(es, en, ruta, malos) {
    const t = tipo(es);
    if (tipo(en) !== t) { malos.push(`${ruta}: ${en === undefined ? "sin inglés" : `es ${tipo(en)} y no ${t}`}`); return; }
    if (t === "function" && en.length > es.length) malos.push(`${ruta}: pide ${en.length} datos y le llegan ${es.length}`);
    if (t === "list" && en.length !== es.length) malos.push(`${ruta}: tiene ${en.length} y no ${es.length}`);
    if (t !== "list" && t !== "object") return;
    Object.keys(es).forEach(k => comparar(es[k], en[k], `${ruta}.${k}`, malos));
    Object.keys(en).filter(k => !(k in es)).forEach(k => malos.push(`${ruta}.${k}: el castellano no la tiene`));
  }
  // el texto de un dato. Uno sin inglés (los datos cambiaron en la actualización automática y el inglés quedó como estaba) se ve en castellano
  function dato(s) {
    if (typeof s !== "string" || !/\p{L}/u.test(s)) return s;
    if (Object.hasOwn(DATOS, s)) return DATOS[s];
    if (!avisados.has(s)) { avisados.add(s); console.error(`Sin inglés en "datos" de textos.json: ${s}`); }
    return s;
  }
  return {
    en(programa, textos) { TEXTOS[programa] = textos; },
    usar(programa, es) {
      const malos = [];
      comparar(es, TEXTOS[programa], programa, malos);
      if (malos.length) { console.error(`El inglés de la herramienta no coincide: ${malos.join(", ")}`); return null; }
      return {TX: TEXTOS[programa], dato, RAIZ: "../"};
    },
  };
})();
