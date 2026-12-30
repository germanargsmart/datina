// El recorrido de los artículos (30 de diciembre de 2026, docs/roadmap/INGLES.md): lo que muestra cada artículo (su texto, sus límites, sus gráficos con sus
// rótulos, sus nombres para los lectores de pantalla y todos sus cuadros, y sus enlaces) en 1440 y 390 píxeles, y las frases que hoy no salen. Esas
// frases dependen de los datos ("en ninguna", "Sin CABA...", una relación que va en sentido contrario) y pueden aparecer en una actualización: ESCENARIOS
// cambia los datos (sitio/datos/fichas.js, solo lo que se sirve acá) para que cada una salga. Lo usa scripts/prueba_ingles_paginas.mjs.
//
// Suelto, guarda lo que muestran los artículos, o compara dos guardados (para controlar que el castellano no cambió):
//   node scripts/recorrido_articulos.mjs SITIO SALIDA.json [es|en] [a-artículo...]
//   node scripts/recorrido_articulos.mjs --comparar ANTES.json DESPUES.json
// Y --ramas mide qué textos en inglés no salen nunca en el recorrido, para sumarles un escenario:
//   node scripts/recorrido_articulos.mjs --ramas SITIO a-artículo...
// Termina con 1 si algo cambió. Un artículo de series nuevo en inglés suma sus escenarios a la lista.
import { createServer } from "node:http";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { abrirChrome, espera } from "./cdp.mjs";

// los cruces: [artículo, tabla, primer dato, segundo dato], una fila por parte
const CRUCES = [
  ["a-pobreza-desocupacion", "capitales_eph", "desocupacion", "pobreza"], ["a-pobreza-desocupacion", "capitales_eph", "empleo", "pobreza"],
  ["a-alquiler-pobreza", "capitales_eph", "pobreza", "alquila"], ["a-viviendas-alquiler", "capitales", "en_departamento", "alquila"],
  ["a-atn-presupuesto", "cruces_provincias", "atn_hab", "apoyo_presupuesto"], ["a-exportaciones-empleo", "cruces_provincias", "exportaciones", "empleo_privado"],
  ["a-cloacas-mortalidad", "cruces_provincias", "cloaca", "mortalidad_infantil"], ["a-cobertura-esperanza", "cruces_provincias", "sin_cobertura", "esperanza_vida"],
  ["a-cobertura-esperanza", "cruces_provincias", "sin_cobertura", "madres_adolescentes"], ["a-internet-aprender", "cruces_provincias", "internet", "aprender_mat"],
  ["a-inversion-aprender", "cruces_provincias", "gasto_alumno", "aprender_mat"]];
const DE_CRUCES = [...new Set(CRUCES.map(c => c[0]))];
const EPH = ["a-pobreza-desocupacion", "a-alquiler-pobreza"], APRENDER = ["a-internet-aprender", "a-inversion-aprender"];
// lo que corre después de los datos. corr reparte los valores del segundo dato entre los mismos lugares hasta que la correlación de Spearman queda
// a menos de 0,04 de la pedida, siempre igual
const AYUDA = `const D = window.DATINA, R = D.resumen, T = D.datos;
const puestos = v => { const o = v.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]), r = []; o.forEach(([, i], k) => { r[i] = k; }); return r; };
const rho = (a, b) => { const p = puestos(a), q = puestos(b), n = p.length; return 1 - 6 * p.reduce((s, x, i) => s + (x - q[i]) ** 2, 0) / (n * (n * n - 1)); };
const corr = (t, x, y, r) => { const F = T[t].filter(f => f[x] != null && f[y] != null), xs = F.map(f => f[x]), ys = F.map(f => f[y]).sort((a, b) => a - b), px = puestos(xs), n = F.length;
  let mejor = null;
  for (let s = 1; s < 40; s++) for (let w = 0; w <= 1; w += .02) {
    const azar = i => (Math.sin((i + 1) * 12.9898 * s) * 43758.5453 % 1 + 1) % 1, q = puestos(px.map((p, i) => (r < 0 ? n - p : p) / n * w + azar(i) * (1 - w))), d = Math.abs(rho(xs, q) - r);
    if (!mejor || d < mejor[0]) mejor = [d, q];
    if (d < .04) { s = 99; break; }
  }
  F.forEach((f, i) => { f[y] = ys[mejor[1][i]]; }); };
`;
const cruzar = r => CRUCES.map(([, t, x, y]) => `corr("${t}", "${x}", "${y}", ${r});`).join("\n");
// los artículos de series: los datos del resumen que cambian, por su lugar ("economia.salarios"). Las relaciones (rs) van del 0,8 al 0,05 y con los dos signos
const res = (donde, o) => `Object.assign(${["R", ...donde.split(".")].join(".")}, ${JSON.stringify(o)});`;
const med = o => Object.entries(o).map(([k, v]) => `Object.assign(R.cruces_series_med["${k}"], ${JSON.stringify(v)});`).join("\n");
// [nombre, artículos, lo que cambia en los datos]
export const ESCENARIOS = [
  // cada palabra de la escala, a favor y en contra de la pregunta. Con dos partes que comparten un dato, la segunda manda en el que comparten
  ...[.8, .5, .3, .05, -.05, -.3, -.5, -.8].map(r => [`correlación ${r}`, DE_CRUCES, cruzar(r)]),
  // un caso extremo: la correlación de Pearson se separa de la de Spearman, y sin ese caso la relación cambia
  ["un caso extremo", DE_CRUCES, cruzar(.3) + CRUCES.map(([, t, x, y]) => `{ const F = T["${t}"].filter(f => f["${x}"] != null && f["${y}"] != null).sort((a, b) => a["${x}"] - b["${x}"]); F[0]["${y}"] = Math.max(...F.map(f => f["${y}"])) * 3; F[0]["${x}"] = 0; }`).join("\n")],
  ["un dato que falta", DE_CRUCES, CRUCES.map(([, t, x]) => `T["${t}"].find(f => f.codigo_indec === "86" || f.codigo_indec === 86)["${x}"] = null;`).join("\n")],
  // la precisión de la pobreza de cada capital: ninguna, una o varias en cada grupo
  ...[[[], []], [["CABA"], []], [[], ["Neuquén-Plottier"]], [["CABA"], ["Gran Mendoza", "Formosa"]], [["CABA", "Gran Mendoza", "Formosa"], ["Neuquén-Plottier"]]]
    .map(([c, n]) => [`precisión ${c.length} y ${n.length}`, EPH, `Object.assign(R.capitales_eph_res, {cuidado: ${JSON.stringify(c)}, no_confiable: ${JSON.stringify(n)}});`]),
  ["los mismos períodos", DE_CRUCES, `[R.cruces, R.capitales, R.capitales_eph].forEach(l => l.forEach(m => { m.periodo = "2025"; }));`],
  ["otros períodos", [...EPH, "a-viviendas-alquiler"], `R.capitales_eph.forEach(m => { m.periodo = /semestre/.test(m.periodo) ? "segundo semestre de 2026" : "los cuatro trimestres hasta el cuarto de 2026"; });`],
  ["ninguna capital con más de un tercio que alquila", ["a-viviendas-alquiler"], `T.capitales.forEach(f => { f.alquila = Math.min(f.alquila, 30); });`],
  ["una capital con más de un tercio que alquila", ["a-viviendas-alquiler"], `T.capitales.forEach(f => { f.alquila = Math.min(f.alquila, f.territorio === "CABA" ? 99 : 30); });`],
  ["CABA no es la de más empleo", ["a-exportaciones-empleo"], `T.cruces_provincias.find(f => f.territorio === "CABA").empleo_privado = 5;` + med({empleo_privado: {med_ini: 8, med_fin: 9, sube: 24}, exportaciones: {sube: 0}})],
  ["el empleo no sube en ninguna", ["a-exportaciones-empleo"], med({empleo_privado: {sube: 0}, exportaciones: {sube: 24}})],
  ["ninguna con menos de la mitad con cloacas", ["a-cloacas-mortalidad"], `T.cruces_provincias.forEach(f => { f.cloaca = Math.max(f.cloaca, 50 + f.cloaca / 10); });` + med({mortalidad_infantil: {sube: 24}})],
  ["una con menos de la mitad con cloacas", ["a-cloacas-mortalidad"], `T.cruces_provincias.forEach((f, i) => { f.cloaca = i === 5 ? 40 : 50 + f.cloaca / 3; });` + med({mortalidad_infantil: {sube: 3}})],
  ["las cloacas no suben en ninguna y la cobertura mejora en todas", ["a-cloacas-mortalidad", "a-cobertura-esperanza"], `T.censos_provincias.forEach(r => { r.valor_2022 = r.valor_2010 - 1; }); T.madres_adolescentes_provincias.forEach(r => { const [a, b] = Object.keys(r).filter(k => /^pct_/.test(k)).sort(); r[b] = r[a]; });`],
  ["los ATN suben en todas", ["a-atn-presupuesto"], med({atn_hab: {sube: 24}})],
  ["los ATN no suben en ninguna", ["a-atn-presupuesto"], med({atn_hab: {sube: 0}})],
  ["las conexiones y la inversión no suben en ninguna", APRENDER, med({internet_fijo: {sube: 0}, gasto_alumno: {sube: 0}})],
  ["las conexiones y la inversión suben en todas", APRENDER, med({internet_fijo: {sube: 24}, gasto_alumno: {sube: 24}})],
  ["sin Aprender por tipo de escuela", APRENDER, `T.aprender_diagnostico = [];`],
  // los de series (segunda tanda). Cada escenario fuerza varias frases a la vez: son dos cargas por artículo en la prueba
  ["los salarios le ganan a los precios", ["a-salario-real"], res("economia.salarios", {vs_base_priv: 5.2, vs_base_pub: 3.1, vs_base_reg: 2, real_priv: 2.4, real_pub: 1.1}) +
    `R.economia.salarios.gobiernos.forEach((g, i) => { g.priv = i ? 3.3 : -2; g.pub = 1.2; }); R.salarios.var_real_12m = 4; R.salarios.n_suben = 24;`],
  ["los salarios no cambian", ["a-salario-real"], res("economia.salarios", {vs_base_priv: 0, vs_base_pub: 0.04, vs_base_reg: 0, real_priv: 0, real_pub: 0}) +
    `R.economia.salarios.gobiernos.forEach(g => { g.priv = 0; g.pub = 0; }); R.salarios.var_real_12m = 0; R.salarios.n_suben = 1;`],
  ["la canasta más cara, con más pobreza", ["a-canasta-regiones"], `R.economia.canasta.periodo = T.canasta_regiones[0].periodo; R.economia.canasta.ia_cbt = 20; const pat = T.canasta_regiones.find(r => r.codigo === "patagonia"); pat.cba = 330000; ` +
    `T.pobreza_aglomerados.filter(r => r.nombre === "Patagonia").forEach(r => { r.pobreza = 60; r.indigencia = 15; });`],
  ["la canasta más cara, ni con más ni con menos pobreza", ["a-canasta-regiones"], `const pat = T.canasta_regiones.find(r => r.codigo === "patagonia"), nea = T.canasta_regiones.find(r => r.codigo === "noreste"); pat.cba = nea.cba * 1.02; ` +
    `T.pobreza_aglomerados.filter(r => r.nombre === "Patagonia").forEach(r => { r.pobreza = 32; r.indigencia = 7; });`],
  ["el dólar real en su máximo y una relación fuerte", ["a-dolar-inversion"], `const D = R.dolar; D.itcrm_max = D.costo_min = D.ult; ` + res("dolar", {itcrm_vs_prom: 30, costo_vs_prom: -25, rs_espejo: -.5, rs_imp: .5, rs_sig: .8, rs_sig_sin: .7,
    rs_imp_sin: .7, rs_var_total: .5, rs_var_imp: .8, inv_var: -12, sig_barato: -3, sig_medio: -1, sig_caro: 4}) + `D.inv_max_anio = D.inv_ult;`],
  ["el dólar real en su mínimo y ninguna relación", ["a-dolar-inversion"], `const D = R.dolar; D.itcrm_min = D.costo_max = D.ult; ` + res("dolar", {rs_imp: .1, rs_sig: -.1, rs_sig_sin: -.05, rs_imp_sin: .1, rs_var_total: -.1, rs_var_imp: .05, rs_var_nac: 0, rs_var_cons: .1})],
  ["la inversión y el dólar, una relación moderada", ["a-dolar-inversion"], res("dolar", {rs_imp: -.3, rs_sig: -.7, rs_sig_sin: -.45, rs_imp_sin: -.65, rs_var_total: -.45, rs_var_imp: -.5})],
  ["la inversión sube con el dólar, y desde el final de los primeros años no hay relación", ["a-dolar-inversion"], res("dolar", {rs_sig: -.65, rs_sig_sin: .1, rs_var_total: .3, rs_var_imp: .3, rs_var_nac: .3, rs_var_cons: .3})],
  ["el año más alto de las compras es otro", ["a-compras-dolares"], `const D = R.dolar; D.fae_max_anio = 2019; D.fae_max = 40000; D.fae_neg = []; D.fae_ytd = null; D.rs_fae = -.5;`],
  ["las compras, menores con el dólar barato", ["a-compras-dolares"], `const D = R.dolar; D.fae_neg = [2013]; D.fae_ytd.mes = 1; D.rs_fae = .7;`],
  ["en el último trimestre se vendieron más dólares de los que se compraron", ["a-compras-dolares"], `R.dolar.fae_q_ult[1] = -300;`],
  ["el turismo al revés", ["a-turismo-dolar"], res("turismo_dolar", {rs_salen: .7, rs_llegan: -.65, rs_salen_con: .8, rs_llegan_con: -.7, rs_balanza: -.5, rs_brasil: .05, rs_chile: .7, rs_uruguay: .5, balanza_12m: 1500000, tcr_vs_prom: 12, tcr_brasil_vs_prom: 8, brasil_primero: false})],
  ["el turismo sin relación", ["a-turismo-dolar"], res("turismo_dolar", {rs_salen: -.1, rs_llegan: .05, rs_balanza: .1}) + `R.turismo_dolar.bz_max[1] = -20000; R.turismo_dolar.bz_pos = 0;`],
  ["el turismo, dos relaciones débiles", ["a-turismo-dolar"], res("turismo_dolar", {rs_salen: -.3, rs_llegan: .3})],
  ["el turismo, dos relaciones moderadas", ["a-turismo-dolar"], res("turismo_dolar", {rs_salen: -.5, rs_llegan: .5})],
  ["la nafta sigue al petróleo", ["a-nafta-dolares"], res("nafta_dolares", {rs_var: .8, rs_nivel: .7, rs_var_sin: .85, pesos_var_ult: -4, tc_var_ult: -2})],
  ["la nafta va al revés del petróleo", ["a-nafta-dolares"], res("nafta_dolares", {rs_var: -.3, rs_nivel: .1, rs_var_sin: -.1, rs_pesos_tc: .5, tc_var_ult: -6})],
  ["la nafta y el petróleo sin relación", ["a-nafta-dolares"], res("nafta_dolares", {rs_var: .1, rs_nivel: .1})],
  ["las exportaciones, menores que en el comienzo", ["a-exportaciones-dolar"], `const X = R.exportaciones_dolar; ` + res("exportaciones_dolar", {total_max_anio: 2011, tcr_vs_prom: 20, tcr_brasil_vs_prom: 15, rs_mismo: -.7, rs_moi_brasil: .65}) +
    `Object.assign(X.rs, {total: -.5, primarios: .1, moa: .7}); Object.assign(X.pct, {primarios: 50}); Object.assign(X.cant_ult, {total: 90, primarios: 80, moa: 95, moi: 70, combustibles: 160});`],
  ["las manufacturas industriales, primeras", ["a-exportaciones-dolar"], `const X = R.exportaciones_dolar; ` + res("exportaciones_dolar", {rs_moi_brasil: .1}) + `Object.assign(X.rs, {total: .1, moi: .5}); Object.assign(X.pct, {moi: 50});`],
  ["los combustibles, primeros", ["a-exportaciones-dolar"], `const X = R.exportaciones_dolar; ` + res("exportaciones_dolar", {rs_moi_brasil: .1}) + `Object.assign(X.rs, {total: .05, combustibles: -.6}); Object.assign(X.pct, {combustibles: 50});`],
  // los de series (tercera tanda)
  ["la Argentina crece menos y cae más que los demás", ["a-paises-ricos"], `const M = R.maddison; M.cambio_max = 4.2; M.guerra.eu_caida = 3; M.guerra.arg_suba = -4; M.caidas.empatados = 2; M.pasaron.abajo = []; M.al.pasaron = [["Trinidad y Tobago", null, 140]]; ` +
    `Object.values(M.etapas).forEach(e => { e.argentina = -1; }); M.crisis = M.crisis.map(c => [c[0], c[1], c[1] === 1990 ? -22.8 : -5, null]);`],
  ["la Argentina crece casi igual que los demás", ["a-paises-ricos"], `const M = R.maddison; M.caidas.empatados = 1; M.pasaron.abajo = ["Venezuela", "Chile"]; M.al.pasaron = [["Chile", 1996, 124]]; ` +
    `Object.values(M.etapas).forEach((e, i) => { e.argentina = 2; e.europa_occidental = i % 2 ? 2.06 : 2; e.estados_unidos = i % 2 ? 2 : 3; });`],
  ...[.5, .3, .1].map(r => [`el empleo de las mujeres y la secundaria, ${r}`, ["a-empleo-mujeres"], `Object.assign(R.empleo_mujeres.sec, {rs: ${r}, sin: ["La Pampa", ${r + .1}]});`]),
  ["el mismo nombre primero en todas y un cambio entre los varones", ["a-nombres-provincias"], `const cu = R.curiosidades; delete cu.lionel_anio; R.nacimientos.anio_ult = cu.nom_anio - 1; cu.nom_primeros[0][2] = "Bautista"; ` +
    `T.nombres_top.filter(r => r.codigo_indec !== "00").forEach(r => { if (r.mostrar === cu.varon && r.sexo === "M") r.cantidad = 1e6; if (r.mostrar === cu.nena && r.sexo === "F") r.cantidad = 1e6; }); ` +
    `T.nombres_top.filter(r => r.codigo_indec === "00" && r.sexo === "F").forEach(r => { r.cantidad *= 3; });`],
  ["ningún nombre en todas y varios cambios entre los varones", ["a-nombres-provincias"], `const cu = R.curiosidades; cu.lionel_prev = 3000; R.nacimientos.anio_ult = cu.nom_anio; cu.nom_primeros[0][2] = "Bautista"; cu.nom_primeros[3][2] = "Thiago"; ` +
    `T.nombres_top.filter(r => r.codigo_indec === "02" || r.codigo_indec === "94").forEach((r, i) => { r.mostrar = "Nombre " + i; });`],
  ["un solo nombre entre los diez más elegidos de todas", ["a-nombres-provincias"], `const cu = R.curiosidades; T.nombres_top.filter(r => r.codigo_indec === "02" && r.mostrar !== cu.varon).forEach(r => { r.mostrar = "Nombre " + r.nombre; });`],
  ["las regalías no son de Neuquén y el petróleo baja", ["a-vaca-muerta"], `const P = R.petroleo; P.reg_top = "Chubut"; P.record = false; P.ytd.pet.var = -3; P.ytd.gas.var = 0; P.reg_n_10 = 1;`],
  ["el petróleo no convencional ya pesaba", ["a-vaca-muerta"], `(T.petroleo_anual || []).concat(...Object.values(T).filter(t => Array.isArray(t) && t[0] && "pct_pet_nc" in t[0])).forEach(r => { r.pct_pet_nc = Math.max(r.pct_pet_nc, 3); });`],
  ...[[.8, .3], [.5, -.05], [-.5, -.8]].map(([a, b]) => [`los que nacieron en otra provincia, el alquiler ${a} y el salario ${b}`, ["a-migracion-interna"], `corr("cruces_provincias", "otra_provincia", "alquila", ${a}); corr("cruces_provincias", "otra_provincia", "salario", ${b});`]),
  ["los que nacieron en otra provincia, menos concentrados", ["a-migracion-interna"], `R.migraciones.censo.otra_bajos[1] = 12; T.cruces_provincias.forEach(r => { r.otra_provincia = Math.min(r.otra_provincia, 45) * (r.region === "Patagonia" ? .4 : 1); });`],
  ["ninguna provincia votó siempre como el país", ["a-ganador-provincias"], `const E = R.elecciones.filter(e => e.vuelta >= 1); Object.keys(E[0].gan_prov).forEach((c, i) => { const e = E[i % 3 + 4]; e.gan_prov[c] = e.candidatos.find(x => x.c !== e.ganador).c; }); ` +
    `E.forEach(e => { e.provisorio = false; e.prov_ganador = Math.max(e.prov_ganador, 13); });`],
  ["una sola provincia votó siempre como el país", ["a-ganador-provincias"], `const E = R.elecciones.filter(e => e.vuelta >= 1), otra = e => e.candidatos.find(x => x.c !== e.ganador).c, cs = Object.keys(E[0].gan_prov); ` +
    `cs.forEach((c, i) => E.forEach((e, j) => { e.gan_prov[c] = i === 0 || j % 12 !== i % 4 + 3 || i === 2 ? e.ganador : otra(e); })); E.forEach((e, j) => { if (j % 2) e.gan_prov[cs[1]] = otra(e); if (j < 9) e.gan_prov[cs[3]] = e.candidatos.find(x => x.espacio !== "Peronismo").c; }); ` +
    `E[1].prov_ganador = 8; E[4].prov_ganador = 7;`],
  ["un solo cambio de espacio, en todas menos una", ["a-ganador-provincias"], `const P1 = R.elecciones.filter(e => e.vuelta === 1), esP = x => x.espacio === "Peronismo"; P1.forEach((e, j) => Object.keys(e.gan_prov).forEach((c, i) => { ` +
    `e.gan_prov[c] = e.candidatos.find(x => esP(x) === (i === 0 || j < P1.length - 1)).c; }));`],
  ["una provincia siempre con el mismo espacio, que no es el peronismo", ["a-ganador-provincias"], `const E = R.elecciones.filter(e => e.vuelta >= 1); E.forEach(e => { const o = e.candidatos.find(x => x.espacio !== "Peronismo"); o.espacio = "UCR y aliados"; ` +
    `Object.keys(e.gan_prov).forEach((c, i) => { if (i > 4) e.gan_prov[c] = o.c; }); }); E.filter(e => e.vuelta === 2).forEach(e => { const p = E.find(x => x.anio === e.anio && x.vuelta === 1); p.ganador = e.ganador; });`],
  ["los aportantes caen, el año está completo y el mínimo sube", ["a-aportantes"], `const J = R.jubilaciones, H = R.haberes; J.mes = null; J.min_anio = 2019; H.meses = 12; H.var_real_min_ad = 12; H.var_real_sal = -5; ` +
    `const A = T.jubilaciones_aportantes; A[0].aportantes = A.at(-1).aportantes * 1.2; A.at(-1).mes = null; T.haberes_previsionales.at(-1).meses = 12;`],
  ["los aportantes crecen más que los beneficios", ["a-aportantes"], `const A = T.jubilaciones_aportantes; A[0].aportantes = A.at(-1).aportantes / 3;`],
  ["los aportantes no cambian", ["a-aportantes"], `const A = T.jubilaciones_aportantes; A[0].aportantes = A.at(-1).aportantes; R.haberes.var_real_min_ad = 0; R.haberes.var_real_jub = 0;`],
  ["la maternidad adolescente subió en una provincia y las necesidades básicas, .3", ["a-madres-adolescentes"], `const P = T.madres_adolescentes_provincias, k = Object.keys(P[0]).filter(x => /\\d{4}/.test(x)).sort(); P[5][k.at(-1)] = P[5][k[0]] + 2; ` +
    `const Y = T.nacimientos; Y.at(-2).madres_menores_20 = Y.at(-1).madres_menores_20 - 5; corr("cruces_provincias", "pct_hog_nbi_2022", "madres_adolescentes", .3);`],
  ...[.5, .1, -.6].map(r => [`las necesidades básicas y la maternidad adolescente, ${r}`, ["a-madres-adolescentes"], `corr("cruces_provincias", "pct_hog_nbi_2022", "madres_adolescentes", ${r});`]),
  ...[.8, .3, .05, -.5].map(r => [`el peso en el Congreso y los ATN, ${r}`, ["a-peso-voto"], `corr("cruces_provincias", "peso_voto", "atn_hab", ${r});`]),
  ["ninguna provincia atrasada, sin ATN y con otro año", ["a-coparticipacion"], `const CPA = R.coparticipacion; CPA.atrasadas = {}; R.transferencias.n_atn_ult = 0; CPA.anio_txt = String(CPA.anio); R.fiscal.anio_txt = String(R.fiscal.anio); corr("cruces_provincias", "autonomia_fiscal", "empleo_privado", .3);`],
  ["dos provincias atrasadas y una sola que subió", ["a-coparticipacion"], `const CPA = R.coparticipacion; CPA.atrasadas = {"Chaco": CPA.anio - 1, "Salta": CPA.anio - 1}; R.transferencias.n_atn_ult = 1; let s = 0; T.coparticipacion_provincias.forEach(r => { if (r.pct_ingresos_ini != null && r.pct_ingresos > r.pct_ingresos_ini && s++) ` +
    `r.pct_ingresos = r.pct_ingresos_ini - 1; }); corr("cruces_provincias", "autonomia_fiscal", "empleo_privado", -.5);`],
  ["las transferencias son de otro año que la coparticipación", ["a-coparticipacion"], `const CPA = R.coparticipacion; T.coparticipacion_provincias.forEach(r => { if (r.anio === CPA.anio) r.anio--; }); CPA.anio--; corr("cruces_provincias", "autonomia_fiscal", "empleo_privado", .1);`],
];
// los estados de la calculadora de la canasta (a-canasta-regiones): cada región, una persona sola (con un adulto equivalente justo y con una parte), los doce
// lugares ocupados, que apagan el botón, y los tres resultados de un ingreso. $ es la caja
const CALCULADORA = [
  ...["gba", "pampeana", "noreste", "noroeste", "cuyo", "patagonia"].map(r => [`calculadora: ${r}`, `poner($(".calc-region"), "${r}");`]),
  ["calculadora: ingreso bajo la línea de indigencia", `poner(ing, 500000);`], ["calculadora: ingreso bajo la línea de pobreza", `poner(ing, 1000000);`], ["calculadora: ingreso por encima", `poner(ing, 4000000);`],
  ["calculadora: una persona", `poner(ing, ""); while ($(".calc-lista").children.length > 1) $(".calc-lista li:last-child .calc-quitar").click();`],
  ["calculadora: una mujer mayor", `poner($("[data-c=sexo]"), "mujeres"); poner($("[data-c=edad]"), "22");`],
  ["calculadora: doce personas", `while (!$(".calc-sumar").disabled) $(".calc-sumar").click();`]];

const TIPOS = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".geojson": "application/json",
  ".csv": "text/csv; charset=utf-8", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".jpg": "image/jpeg"};
// las tablas con los datos cambiados: una dirección con ?escenario=N pide los datos (fichas.js) desde una página con esa marca
export function conEscenario(texto, n) { return `${texto}\n;(() => {${AYUDA}\n{ ${ESCENARIOS[n][2]} }\n})();`; }

// lo que muestra el artículo de la página: su texto con sus marcas (sin los dibujos), y cada gráfico con sus rótulos y sus cuadros
const LEER = graficos => `(async () => {
  const n = document.querySelector("article.nota"); if (!n) return null;
  const c = n.cloneNode(true); c.querySelectorAll(".grafico").forEach(g => { g.innerHTML = ""; g.removeAttribute("style"); });
  c.querySelectorAll("*").forEach(e => { if (!e.getAttribute("class")) e.removeAttribute("class"); });
  const t = [], w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); for (let x; (x = w.nextNode());) { const s = x.nodeValue.replace(/\\u00a0/g, " ").trim(); if (s) t.push(s); }
  const r = {html: c.innerHTML, textos: t, parrafos: [...c.querySelectorAll("h1, h2, h3, p, li, summary, .accion")].map(e => e.textContent.replace(/\\s+/g, " ").trim()),
    enlaces: [...c.querySelectorAll("a[href]")].map(a => a.getAttribute("href")),
    etiquetas: [...c.querySelectorAll("[aria-label], button, option")].map(e => (e.getAttribute("aria-label") || e.textContent) + (e.disabled ? " (apagado)" : "") + (e.hidden ? " (oculto)" : "")), graficos: {}};
  if (${graficos}) for (const g of n.querySelectorAll(".grafico")) {
    const tips = [], el = document.getElementById("tip");
    for (const e of g.querySelectorAll("*")) for (const o of e.__on || []) if (/^pointer(enter|move)$/.test(o.type)) { el.innerHTML = ""; const b = e.getBoundingClientRect();
      e.dispatchEvent(new PointerEvent(o.type, {pointerType: "mouse", clientX: b.x + b.width / 2, clientY: b.y + b.height / 2})); if (el.innerHTML) tips.push(el.innerHTML); }
    r.graficos[g.dataset.g] = {rotulos: [...g.querySelectorAll("svg text")].map(x => x.textContent), nombres: [...g.querySelectorAll("[aria-label]")].map(x => x.getAttribute("aria-label")),
      avisos: g.querySelector("svg") ? "" : g.textContent, tips};
  }
  return r; })()`;

// recorre un artículo con una pestaña de cdp.mjs: base es la dirección de su carpeta ("http://.../" o "http://.../en/"). Devuelve {estado: lo que muestra}
// (con cada, una función que corre después de leer cada estado, mientras la página sigue abierta)
export async function recorrerArticulo(p, base, id, {anchos = [1440, 390], escenarios = true, cada = null} = {}) {
  const r = {};
  for (const ancho of anchos) {
    await p.tamano(ancho, 900);
    await p.ir(base + id, 700); await p.recorrer(700, 90); await espera(1100);
    const e = await p.eval(LEER(true)), vacios = Object.entries(e?.graficos || {}).filter(([, g]) => !g.rotulos.length).map(([k]) => `el gráfico ${k} quedó sin dibujar`);
    r[`${ancho}`] = {...e, errores: [...p.errores, ...vacios]};
    await cada?.(`${ancho}`);
  }
  if (await p.eval(`!!document.getElementById("calc-canasta")`)) for (const [nombre, js] of CALCULADORA) {
    await p.eval(`(() => { const c = document.getElementById("calc-canasta"), $ = s => c.querySelector(s), ing = $(".calc-ingreso-in");
      const poner = (e, v) => { e.value = v; e.dispatchEvent(new Event(e === ing ? "input" : "change", {bubbles: true})); }; ${js} })()`);
    r[nombre] = {...await p.eval(LEER(false)), errores: [...p.errores]};
    await cada?.(nombre);
  }
  if (escenarios) {
    await p.tamano(1440, 900);
    for (const [i, [nombre, arts]] of ESCENARIOS.entries()) if (arts.includes(id)) {
      await p.ir(`${base}${id}?escenario=${i}`, 150);
      r[nombre] = {...await p.eval(LEER(false)), errores: [...p.errores]};
      await cada?.(nombre);
    }
  }
  return r;
}
// Las dos versiones de un artículo, estado por estado: los mismos párrafos, enlaces y gráficos, las mismas cifras en cada uno, ningún error y nada en castellano.
// es y en son lo que devuelve recorrerArticulo de cada una, soloEs, la expresión con las palabras que solo son castellanas, y nombres, los lugares que se
// escriben igual. Devuelve los problemas
const PALABRAS = {es: {dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12},
  en: {two: 2, both: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, twice: 2}};
// las cifras de un texto, también las escritas en letras. No cuentan el 1 ("una", "primer") ni las palabras de los períodos móviles, que en inglés dicen el
// primer trimestre y el último ("Q4 2025 through Q3 2026") y en castellano solo el último
const cifras = (t, idioma) => { const es = idioma === "es";
  t = t.replace(/\u00a0/g, " ").replace(/−/g, "-").replace(es ? /(?:promedio de )?(?:los )?(?:últimos )?cuatro trimestres(?: hasta el \S+ de \d{4})?/g : /Q[1-4] \d{4} through Q[1-4] \d{4}|four-quarter average|(?:latest )?four (?:published )?quarters/g, " ")
    .replace(es ? /(?:segundo|tercer|cuarto) (?:semestre|trimestre)/g : /January through June|July through December|the second half|Q[1-4](?= \d{4})/g, " ");
  // (el nombre del indicador de Aprender lleva el grado en inglés y en castellano no)
  // los de series: el rótulo de un trimestre ("2.º trim. 2025" y "Q2 2025"), y lo que en castellano no es una cifra ("la segunda, débil", "en el tercio de trimestres")
  // y los miles cortos ("1.785 mil", que en inglés va entero, "1,785,000")
  // y los de la tercera tanda: la licencia ("CC BY 4.0"), los números de los cuadros del censo ("cuadros 2.1 a 2.24"), el rótulo de la segunda vuelta ("2015 (2.ª vuelta)", que
  // en inglés es "runoff") y los departamentos con un número en el nombre
  t = t.replace(/CC BY 4\.0|(?:cuadros|tables) 2\.1 (?:a|to) 2\.24|\(2\.ª vuelta\)|Tres (?:de Febrero|Arroyos|Lomas)/g, " ");
  if (es) t = t.replace(/[1-4]\.(?:er|º) trim\.|\bde (?:-|menos )1 a 1\b/g, " ").replace(/(\d{1,3}(?:\.\d{3})*) mil(?!\p{L}| mill)/gu, "$1.000");
  else t = t.replace(/(?<![\d.,])(\d{1,3}(?:,\d{3})*)(?: thousand|K(?!\p{L}))/gu, "$1,000").replace(/-US\$/g, "US$-").replace(/\bsold US\$(?=[\d,]+ million more than they bought)/g, "US$-").replace(/\b(?:second|third|fourth) quarter(?= of (?:\d{4}|that year))|\bfrom -1 to 1\b|Updated every six months/g, " ").replace(/\bthe second, (?=strong|moderate|weak|nearly)|\bthe third (?=of quarters|when it was|with the highest)|\b(?:middle|expensive) third\b/g, " ");
  if (!es) { t = t.replace(/\ba third\b|6th-grade math \(Aprender\)/g, " ");
    // "the third-lowest" de 24 es la 22.ª con más
    const total = +(t.match(/^Of the (\d+) .* furthest from/) || [])[1]; if (total) t = t.replace(/the (?:(\d+)\w\w-|(\w+)-)?lowest/g, (m, a, b) => ` ${total + 1 - (+a || PALABRAS.en[b] || 1)} `); }
  const n = [...t.matchAll(/(?<![\d.,])-?\d[\d.,]*/g)].map(m => { const x = m[0].replace(/[.,]+$/, ""); return +(es ? x.replace(/\./g, "").replace(",", ".") : x.replace(/,/g, "")); });
  for (const w of t.toLowerCase().match(/\p{L}+/gu) || []) if (PALABRAS[idioma][w]) n.push(PALABRAS[idioma][w]);
  return n.filter(x => x !== 1).sort((x, y) => x - y).join(" "); };
export function paridad(id, es, en, {soloEs, nombres = []}) {
  const mal = [], largos = [...nombres].sort((a, b) => b.length - a.length), sin = s => largos.reduce((t, l) => t.split(l).join(" "), s.replace(/\u00a0/g, " "));
  const texto = h => h.replace(/<br>/g, " | ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
  for (const k of new Set([...Object.keys(es), ...Object.keys(en)])) {
    const a = es[k], b = en[k], di = t => mal.push(`${id} (${k}): ${t}`);
    if (!a?.textos || !b?.textos) { di("no se pudo leer en los dos idiomas"); continue; }
    a.errores.forEach(e => di(`error en castellano: ${e.slice(0, 200)}`)); b.errores.forEach(e => di(`error en inglés: ${e.slice(0, 200)}`));
    // ("null votes" son los votos nulos)
    const vacio = t => /undefined|NaN|null(?! votes)|\[object/.test(t), sinDato = b.textos.find(vacio); if (sinDato) di(`un dato sin completar: «${sinDato.slice(0, 160)}»`);
    const pares = [["párrafos", a.parrafos, b.parrafos], ["etiquetas y opciones", a.etiquetas, b.etiquetas]];
    for (const g of new Set([...Object.keys(a.graficos), ...Object.keys(b.graficos)])) {
      const x = a.graficos[g], y = b.graficos[g];
      if (!x || !y) { di(`el gráfico ${g} no está en los dos idiomas`); continue; }
      pares.push([`cuadros de ${g}`, x.tips.map(texto), y.tips.map(texto)]);
      // en una nube de puntos de fechas, los nombres que entran sin pisarse dependen de su largo ("febrero de 2025", y en el celular "feb 2025" y "Feb. 2025"): sus fechas se comparan en los cuadros
      const sinFechas = r => r.filter(s => !/^\p{L}+\.?(?: de)? \d{4}$/u.test(s)).join(" | ");
      if (cifras(sinFechas(x.rotulos), "es") !== cifras(sinFechas(y.rotulos), "en")) di(`los rótulos de ${g} no tienen las mismas cifras: «${x.rotulos.join(" | ").slice(0, 300)}» y «${y.rotulos.join(" | ").slice(0, 300)}»`);
      if (x.nombres.length !== y.nombres.length) di(`${g} tiene ${x.nombres.length} nombres para lectores de pantalla en castellano y ${y.nombres.length} en inglés`);
    }
    for (const [que, x, y] of pares) {
      if (x.length !== y.length) { di(`${x.length} ${que} en castellano y ${y.length} en inglés`); continue; }
      x.forEach((t, i) => { if (cifras(t, "es") !== cifras(y[i], "en")) di(`${que}: las cifras no son las mismas (${cifras(t, "es")} y ${cifras(y[i], "en")}): «${t.slice(0, 220)}» y «${y[i].slice(0, 220)}»`); });
    }
    if (a.enlaces.length !== b.enlaces.length) di(`${a.enlaces.length} enlaces en castellano y ${b.enlaces.length} en inglés`);
    const iguales = new Set(a.parrafos.filter(t => /\p{L}{4}/u.test(sin(t))));
    for (const t of new Set([...b.textos, ...b.parrafos, ...b.etiquetas.map(s => s.replace(/ \((?:apagado|oculto)\)$/, "")), ...Object.values(b.graficos).flatMap(g => [...g.rotulos.map(s => s.replace(/^(.{3,}?)…(?=\1)/, "")), ...g.nombres, ...g.tips.map(texto)])]))
      if (iguales.has(t) || soloEs.test(sin(t)) || /\bCABA\b/.test(t)) di(`quedó en castellano: «${t.slice(0, 200)}»`);
  }
  return mal;
}
// las respuestas de cada estado: la del artículo tiene que ser la de su tarjeta en la lista (ingles_listas.py). En los cruces, las de "En síntesis". En los de
// series, la de la bajada, y con la primera oración que sigue si la castellana (guia, el mismo artículo en castellano) mide menos de 40 letras, como la tarjeta
// (DATINA_ARMADO_ARTICULOS en scripts/partes/articulos.js)
const limpiar = h => h.replace(/<[^>]+>/g, "").replace(/&nbsp;|\u00a0/g, " ");
export const respuestas = (r, guia = r) => Object.fromEntries(Object.entries(r).map(([k, v]) => {
  const cruce = [...(v.html || "").matchAll(/<li>(<mark>.*?)<\/li>/g)].map(m => limpiar(m[1]));
  if (cruce.length) return [k, cruce];
  const partes = h => h?.match(/<p class="nota-bajada"><mark>(.*?)<\/mark>\s*([\s\S]*?)<\/p>/), m = partes(v.html), g = partes(guia[k]?.html);
  return [k, m && g ? [limpiar(g[1]).length < 40 ? `${limpiar(m[1])} ${limpiar(m[2]).split(/(?<=\.)\s/)[0]}` : limpiar(m[1])] : []];
}));
// un servidor de una carpeta de sitio armado, que cambia los datos de las páginas con ?escenario=N (el navegador manda la dirección de la página en Referer)
export function servir(sitio, fallidos = []) {
  const raiz = normalize(resolve(sitio) + "/");
  return createServer((req, res) => {
    let ruta = decodeURIComponent(new URL(req.url, "http://local").pathname);
    if (ruta.endsWith("/")) ruta += "index.html"; else if (!/\.[a-z0-9]+$/i.test(ruta)) ruta += ".html";
    const archivo = normalize(join(raiz, ruta)), n = /[?&]escenario=(\d+)/.exec(req.headers.referer || "")?.[1];
    if (!archivo.startsWith(raiz)) { res.writeHead(403); res.end(); return; }
    try { let d = readFileSync(archivo); if (n != null && ruta === "/datos/fichas.js") d = conEscenario(d.toString("utf8"), +n);
      res.writeHead(200, {"Content-Type": TIPOS[extname(archivo)] || "application/octet-stream", "Cache-Control": "no-store"}); res.end(d); }
    catch { fallidos.push(ruta); res.writeHead(404); res.end(); }
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const [a, b, c, ...resto] = process.argv.slice(2);
  if (a === "--comparar" && b && c) {
    const [x, y] = [b, c].map(f => JSON.parse(readFileSync(f, "utf8"))), dif = [];
    const mirar = (u, v, donde) => {
      if (u && v && typeof u === "object" && typeof v === "object") { for (const k of new Set([...Object.keys(u), ...Object.keys(v)])) mirar(u[k], v[k], `${donde}.${k}`); return; }
      if (u !== v) dif.push(`${donde}: ${JSON.stringify(u)?.slice(0, 400)} -> ${JSON.stringify(v)?.slice(0, 400)}`);
    };
    mirar(x, y, "");
    console.log(dif.length ? `${dif.length} diferencias\n` + dif.slice(0, 40).join("\n") : `0 diferencias (${Object.keys(x).length} artículos, ${Object.values(x).reduce((s, r) => s + Object.keys(r).length, 0)} estados)`);
    process.exit(dif.length ? 1 : 0);
  }
  if (a === "--ramas" && b && c) {
    // el navegador anota qué partes del código corrieron (Profiler). Cada pedido de una parte en inglés sale distinto, con un número en su última línea: si es
    // igual al anterior, Chrome reusa lo ya leído y no da el detalle. Mide las condiciones con sus dos textos, y no los que se eligen de una lista
    const srv = servir(b), servirlo = srv.listeners("request")[0], visto = {}; let vez = 0, faltan = 0;
    srv.removeAllListeners("request");
    srv.on("request", (req, res) => {
      if (/\/en\/partes\//.test(req.url)) { const fin = res.end.bind(res); res.end = d => fin(d ? Buffer.concat([Buffer.from(d), Buffer.from(`\n//${++vez}`)]) : d); }
      servirlo(req, res);
    });
    await new Promise(r => srv.listen(0, "127.0.0.1", r));
    const ch = await abrirChrome(9600 + Math.floor(Math.random() * 90)), p = await ch.pestana();
    await p.send("Emulation.setEmulatedMedia", {features: [{name: "prefers-reduced-motion", value: "reduce"}]});
    await p.send("Profiler.enable"); await p.send("Profiler.startPreciseCoverage", {callCount: true, detailed: true});
    const cada = async () => { for (const s of (await p.send("Profiler.takePreciseCoverage")).result) {
      const f = /\/en\/partes\/((?:a-[\w-]+|serie|cruce)\.js)/.exec(s.url)?.[1]; if (!f) continue;
      const v = visto[f] ??= {txt: readFileSync(join(b, "en", "partes", f), "utf8"), salio: new Set()}, veces = new Int32Array(v.txt.length);
      s.functions.flatMap(x => x.ranges.map(r => ({...r, count: x.isBlockCoverage ? r.count : 0}))).sort((x, y) => x.startOffset - y.startOffset || y.endOffset - x.endOffset)
        .forEach(r => veces.fill(r.count, r.startOffset, r.endOffset));
      veces.forEach((n, i) => { if (n > 0) v.salio.add(i); });
    } };
    for (const id of [c, ...resto]) { await recorrerArticulo(p, `http://127.0.0.1:${srv.address().port}/en/`, id, {cada}); process.stderr.write(id + " "); }
    await ch.cerrar(); srv.close();
    console.log("");
    for (const [f, {txt, salio}] of Object.entries(visto)) {
      const sin = [];
      for (let i = 0; i < txt.length; i++) if (!salio.has(i)) { let j = i; while (j < txt.length && !salio.has(j)) j++;
        const s = txt.slice(i, j); if (/["'`]/.test(s) && /\p{L}{2}/u.test(s)) sin.push(`  línea ${txt.slice(0, i).split("\n").length}: ${s.replace(/\s+/g, " ").trim().slice(0, 200)}`); i = j; }
      console.log(`${f}: ${(txt.match(/ \? /g) || []).length} condiciones, ${sin.length} textos que no salieron`); sin.forEach(s => console.log(s)); faltan += sin.length;
    }
    console.log(`${faltan} textos que no salieron nunca`);
    process.exit(0);
  }
  if (!a || !b) { console.error("Uso: node scripts/recorrido_articulos.mjs SITIO SALIDA.json [es|en] [artículo...], o --comparar ANTES.json DESPUES.json"); process.exit(2); }
  const en = c === "en", carpeta = join(a, en ? "en" : ""), fallidos = [], srv = servir(a, fallidos);
  const ids = resto.length ? resto : readdirSync(carpeta).filter(f => /^a-.*\.html$/.test(f) && readFileSync(join(carpeta, f), "utf8").includes('<article class="nota"')).map(f => f.slice(0, -5)).sort();
  await new Promise(r => srv.listen(0, "127.0.0.1", r));
  // un navegador por recorrido, y no dos pestañas en uno: la pestaña que queda atrás no dibuja los gráficos
  const salida = {}, cola = [...ids], puerto = 9600 + Math.floor(Math.random() * 90);
  await Promise.all([0, 1].map(async k => {
    const ch = await abrirChrome(puerto + k), p = await ch.pestana(); await p.send("Emulation.setEmulatedMedia", {features: [{name: "prefers-reduced-motion", value: "reduce"}]});
    for (let id; (id = cola.shift());) { salida[id] = await recorrerArticulo(p, `http://127.0.0.1:${srv.address().port}/${en ? "en/" : ""}`, id); process.stderr.write(id + " "); }
    await ch.cerrar();
  }));
  srv.close();
  const orden = Object.fromEntries(ids.map(i => [i, salida[i]]));
  writeFileSync(b, JSON.stringify(orden, null, 1));
  const errores = ids.flatMap(i => Object.entries(orden[i]).flatMap(([k, v]) => (v.errores || ["sin artículo"]).map(e => `${i} (${k}): ${e}`)));
  console.log(`\n${ids.length} artículos, ${ids.reduce((s, i) => s + Object.keys(orden[i]).length, 0)} estados, ${errores.length} errores` + (fallidos.length ? `, no están: ${[...new Set(fallidos)].join(", ")}` : ""));
  errores.slice(0, 20).forEach(e => console.log(e));
}
