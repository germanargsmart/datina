(() => {
const TITULOS = {"a-alquiler-pobreza": "Do more households rent in the provincial capitals with less poverty?", "a-atn-presupuesto": "Do legislators from provinces that receive more National Treasury Contributions (ATN) vote for the budget more often?", "a-cloacas-mortalidad": "Do more babies die where fewer households have sewer connections?", "a-cobertura-esperanza": "Is life expectancy lower and teenage motherhood more common where fewer people have health insurance?", "a-exportaciones-empleo": "Do the provinces that export the most per resident have more registered private-sector jobs?", "a-internet-aprender": "Do children learn more math in the provinces with more home internet?", "a-inversion-aprender": "Do children do better in math in the provinces that spend more per student?", "a-pobreza-desocupacion": "Is there more poverty in the provincial capitals with higher unemployment or lower employment?", "a-viviendas-alquiler": "Do more households rent in the provincial capitals with more apartments?"}, METAS = {"a-alquiler-pobreza": "Poverty and households. The share of households that rent is updated quarterly", "a-atn-presupuesto": "Political institutions. Updated yearly", "a-cloacas-mortalidad": "Health. Updated yearly", "a-cobertura-esperanza": "Health. Updated yearly", "a-exportaciones-empleo": "External sector. Updated yearly", "a-internet-aprender": "Education. Updated with each round of Aprender", "a-inversion-aprender": "Education. Updated yearly", "a-pobreza-desocupacion": "Poverty and households. Unemployment and employment are updated quarterly", "a-viviendas-alquiler": "Construction and housing. Updated with each census"};
const propio = (O, a, que) => { if (!O[a.id]) throw new Error(`datina, inglés: falta ${que} de ${a.id} (ingles.py)`); return O[a.id]; };
EN.anotar("TXP:nota", () => EN.textos("nota", {titulo: a => propio(TITULOS, a, "el título"), meta: a => propio(METAS, a, "la sección y la frecuencia")}));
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
