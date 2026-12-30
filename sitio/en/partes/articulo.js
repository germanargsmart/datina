(() => {
const TITULOS = {"a-alquiler-pobreza": "Do more households rent in the provincial capitals with less poverty?", "a-aportantes": "How many workers pay into the pension system for each retirement benefit?", "a-atn-presupuesto": "Do legislators from provinces that receive more National Treasury Contributions (ATN) vote for the budget more often?", "a-canasta-regiones": "How much does a family need to earn to stay out of poverty in each region?", "a-cloacas-mortalidad": "Do more babies die where fewer households have sewer connections?", "a-cobertura-esperanza": "Is life expectancy lower and teenage motherhood more common where fewer people have health insurance?", "a-compras-dolares": "How many dollars do people and companies buy each year?", "a-coparticipacion": "What is coparticipación, Argentina's federal revenue sharing, and how much does each province get?", "a-dolar-inversion": "Is there more investment in construction when building is cheap in dollars?", "a-empleo-mujeres": "Where do women have the most jobs?", "a-exportaciones-dolar": "Does Argentina export more when the peso is weak?", "a-exportaciones-empleo": "Do the provinces that export the most per resident have more registered private-sector jobs?", "a-ganador-provincias": "Which candidate won each province in each presidential election?", "a-internet-aprender": "Do children learn more math in the provinces with more home internet?", "a-inversion-aprender": "Do children do better in math in the provinces that spend more per student?", "a-madres-adolescentes": "How much did teenage motherhood fall in each province?", "a-migracion-interna": "Which provinces do people move to from other provinces?", "a-nafta-dolares": "Does the price of gasoline in dollars follow the price of oil?", "a-nombres-provincias": "What names do parents give their babies in each province?", "a-paises-ricos": "How far has Argentina fallen behind the rich countries?", "a-peso-voto": "How much does one resident's vote weigh in Congress, province by province?", "a-pobreza-desocupacion": "Is there more poverty in the provincial capitals with higher unemployment or lower employment?", "a-salario-real": "How much does a salary buy today compared with other years?", "a-turismo-dolar": "Do more tourists arrive and fewer residents travel abroad when the peso is weak?", "a-vaca-muerta": "How much has output from the Vaca Muerta shale formation grown, and how much does Neuquén get from it?", "a-viviendas-alquiler": "Do more households rent in the provincial capitals with more apartments?"}, METAS = {"a-alquiler-pobreza": "Poverty and households. The share of households that rent is updated quarterly", "a-aportantes": "Population. Updated quarterly", "a-atn-presupuesto": "Political institutions. Updated yearly", "a-canasta-regiones": "Poverty and households. Updated every six months", "a-cloacas-mortalidad": "Health. Updated yearly", "a-cobertura-esperanza": "Health. Updated yearly", "a-compras-dolares": "Prices and output. Updated monthly", "a-coparticipacion": "Public finances. Updated yearly", "a-dolar-inversion": "Construction and housing. Updated quarterly", "a-empleo-mujeres": "Jobs. Updated with each census", "a-exportaciones-dolar": "External sector. Updated quarterly", "a-exportaciones-empleo": "External sector. Updated yearly", "a-ganador-provincias": "Political institutions. Updated with each election", "a-internet-aprender": "Education. Updated with each round of Aprender", "a-inversion-aprender": "Education. Updated yearly", "a-madres-adolescentes": "Population. Updated yearly", "a-migracion-interna": "Migration. Updated with each census", "a-nafta-dolares": "Transportation. Updated monthly", "a-nombres-provincias": "Population. Updated yearly", "a-paises-ricos": "Prices and output. Updated by hand when the source publishes new data", "a-peso-voto": "Political institutions. Updated yearly", "a-pobreza-desocupacion": "Poverty and households. Unemployment and employment are updated quarterly", "a-salario-real": "Prices and output. Updated monthly", "a-turismo-dolar": "Tourism. Updated monthly", "a-vaca-muerta": "Oil and gas. Updated monthly", "a-viviendas-alquiler": "Construction and housing. Updated with each census"};
const propio = (O, a, que) => { if (!O[a.id]) throw new Error(`datina, inglés: falta ${que} de ${a.id} (ingles.py)`); return O[a.id]; };
EN.anotar("TXP:nota", () => EN.textos("nota", {titulo: a => propio(TITULOS, a, "el título"), meta: a => propio(METAS, a, "la sección y la frecuencia")}));
const ESTRUCTURA = new Set(["id", "tabla", "x", "y", "espera", "desde", "nuevo", "yAuto", "sec", "icono", "titulo", "c", "t", "tipo", "filas", "la", "lb", "mejor", "baja", "dec", "pre",
"col", "clave", "lx", "ly", "ux", "uy", "frec", "dek",
"tablas", "cuentas", "graficos", "dib", "iniciar", "texto", "fichas", "csv", "oraciones"]);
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
const pares = (es, en, donde) => { mezclar(es.map(x => x[1]), en ?? [], donde); return es.map(([k], i) => [k, en[i]]); };
EN.articulo = (id, f) => EN.anotar("TXP:art:" + id, () => {
const es = TXP["art:" + id], {fichas, csv, oraciones, ...en} = typeof f === "function" ? f() : f;
if (!es.oraciones !== !oraciones) throw new Error(`datina, inglés: ${id} ${oraciones ? "tiene de más" : "no tiene"} oraciones (scripts/en/partes/)`);
if (oraciones) {
es.fichas = pares(es.fichas, fichas, id + ".fichas"); es.csv = pares(es.csv, csv, id + ".csv");
const o = es.oraciones; es.oraciones = k => { const t = o(k); mezclar(t, oraciones(k), id + ".oraciones"); return t; };
}
mezclar(es, en, id);
return {[id]: true};
});
})();
