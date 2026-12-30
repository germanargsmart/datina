// Lo común a todos los artículos en inglés (docs/roadmap/INGLES.md, 30 de diciembre de 2026). Cada artículo pide este archivo por "partes_en" de textos.json,
// antes que el suyo. El título sale de "articulos" de textos.json, y la sección con cada cuánto se actualiza, de lo mismo que la página Artículos: ingles.py
// los escribe en las marcas de abajo (_marcas_articulos), y uno que falta frena el armado.
(() => {
const TITULOS = "__ART_TITULOS__", METAS = "__ART_METAS__";
const propio = (O, a, que) => { if (!O[a.id]) throw new Error(`datina, inglés: falta ${que} de ${a.id} (ingles.py)`); return O[a.id]; };
EN.anotar("TXP:nota", () => EN.textos("nota", {titulo: a => propio(TITULOS, a, "el título"), meta: a => propio(METAS, a, "la sección y la frecuencia")}));
// los textos propios de un artículo de cruces: los mismos que en ART (scripts/partes/articulos.js), con la misma forma. Se mezclan sobre los castellanos, y
// cada texto de allá tiene que tener el suyo acá: uno que falta, uno que sobra o una lista con otra cantidad es un error al cargar la página, que frena el
// armado. Un texto que en castellano es una función puede ser acá un texto, y al revés no. No llevan inglés las claves que no se ven (ESTRUCTURA) ni
// las que lx, ly, ux y uy, que en inglés son la clave de las palabras de cruce.js
const ESTRUCTURA = new Set(["id", "tabla", "x", "y", "espera", "desde", "nuevo", "yAuto", "sec", "icono", "titulo", "c", "t", "tipo", "filas", "la", "lb", "mejor", "baja", "dec", "pre",
  "col", "clave", "lx", "ly", "ux", "uy", "frec", "dek"]);
const mezclar = (es, en, donde) => {
  const mal = t => { throw new Error(`datina, inglés: ${donde} ${t} (scripts/en/partes/)`); };
  if (Array.isArray(es)) { if (!Array.isArray(en) || en.length !== es.length) mal(`tiene ${es.length} textos en castellano y ${en?.length ?? 0} en inglés`); }
  else for (const k of Object.keys(en)) if (!(k in es)) mal(`tiene de más ${k}`);
  for (const k of Object.keys(es)) {
    if (!Array.isArray(es) && ESTRUCTURA.has(k)) { if (k in en) mal(`no lleva ${k}`); continue; }
    const v = es[k], w = en[k], tipo = typeof v;
    if (tipo !== "string" && tipo !== "function" && tipo !== "object") continue;
    if (w == null) mal(`no tiene ${k}`);
    if (tipo === "object") mezclar(v, w, `${donde}.${k}`);
    else if (typeof w !== tipo && !(tipo === "function" && typeof w === "string")) mal(`tiene ${k} de otro tipo`);
    else es[k] = w;
  }
};
EN.articulo = (id, en) => EN.anotar("TXP:art:" + id, () => { mezclar(TXP["art:" + id], typeof en === "function" ? en() : en, id); return {[id]: true}; });
})();
