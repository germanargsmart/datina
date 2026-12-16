// "El empleo en blanco que no crece" (26 de diciembre de 2026): el guion es del autor, corregido donde los datos no lo sostenían
// y aprobado por él ("Dale, grabá la voz"). Los cambios y sus motivos: guiones/empleo-en-blanco-propuesta.md
//
// Uso, desde video/:  node scripts/guion-voz-empleo-en-blanco.mjs
// Lee:     datos/empleo/ (su ORIGEN.md dice de dónde sale cada tabla), y del sitio datos/crudo/oede_empleo_ramas.csv
// Escribe: guiones/empleo-en-blanco-voz.md y src/datos/empleo-en-blanco*.json
import { readFileSync, writeFileSync } from "node:fs";
import { CIERRE, duracion, escribirParaVideo, falla, n0, n1, tabla, tablaFrases } from "./guion-comun.mjs";
import { problemasDeVariedad } from "./variedad.mjs";

// SIPA, personas en miles, con estacionalidad: el mismo mes de los dos años, así la estacionalidad no cuenta
const MESES = { ene: 1, feb: 2, mar: 3, abr: 4, may: 5, jun: 6, jul: 7, ago: 8, sep: 9, oct: 10, nov: 11, dic: 12 };
const sipa = readFileSync("datos/empleo/sipa_t21_personas_modalidad_con_estacionalidad.csv", "utf8").split(/\r?\n/).flatMap((l) => {
  const [p, ...v] = l.split(",");
  const iso = p.match(/^(\d{4})-(\d{2})/), corto = p.match(/^([a-z]{3})-(\d{2})/);
  if (!iso && !corto) return [];
  const [privado, publico, casas, autonomos, monotributo, social, total] = v.slice(0, 7).map(Number);
  return [{ anio: iso ? +iso[1] : 2000 + +corto[2], mes: iso ? +iso[2] : MESES[corto[1]], privado, publico, casas, autonomos, monotributo, social, independiente: autonomos + monotributo + social, total }];
});
const FIN = sipa.at(-1), INI = sipa.find((x) => x.anio === 2012 && x.mes === FIN.mes);
if (FIN.mes !== 9 || FIN.anio !== 2026) falla("En septiembre de 2026");
const crece = (k) => (FIN[k] / INI[k] - 1) * 100;
const ANIOS = FIN.anio - INI.anio;
if (ANIOS !== 14) falla("catorce años");
if (Math.abs(crece("privado")) > 1.5) falla("casi los mismos que en 2012");
if (!(FIN.privado > 6000 && FIN.privado < 6200)) falla("algo más de 6 millones");
const maximo = sipa.reduce((a, b) => (b.privado > a.privado ? b : a)), minimo = sipa.reduce((a, b) => (b.privado < a.privado ? b : a));
if (maximo.privado < INI.privado * 1.03 || minimo.privado > INI.privado * 0.97) falla("subió, bajó y no despegó");
const publico = Math.ceil(crece("publico")), independiente = Math.round(crece("independiente"));
if (publico - crece("publico") > 0.5) falla(`casi un ${publico}%`);
if (FIN.monotributo - INI.monotributo < 0.5 * (FIN.independiente - INI.independiente)) falla("sobre todo por el monotributo");

// OEDE: el total por año, sumando las hojas de las provincias. No empalma con el SIPA: no unirlas en una sola línea
const oede = {}, trimestres = {};
for (const r of tabla("../datos/crudo/oede_empleo_ramas.csv")) if (r.rama === "total" && r.valor) (oede[r.anio] = (oede[r.anio] ?? 0) + Number(r.valor) / 4000), (trimestres[r.anio] ??= new Set()).add(r.trimestre);
for (const a of Object.keys(oede)) if (trimestres[a].size < 4) delete oede[a]; // un año sin terminar no se promedia
const PRIMERO = Math.min(...Object.keys(oede).map(Number));
if (PRIMERO !== 1996 || oede[1998] < oede[1996] * 1.1 || oede[2002] > oede[1998] * 0.9 || oede[2011] < oede[2002] * 1.5) falla("Desde 1996 hubo de todo: creció, cayó con la crisis y volvió a crecer hasta 2011");
if ([2012, 2013, 2014].some((a) => oede[a] / oede[a - 1] > 1.02)) falla("ese motor se frenó");

// INDEC, puestos de trabajo: los tres grupos suman 100
const g = tabla("datos/empleo/indec_cgi_puestos.csv").at(-1), puestos = Number(g.total_general_puestos_trabajo);
const de100 = (k) => (Number(g[k]) / puestos) * 100;
const partes = { blanco: de100("total_general_puestos_trabajo_asalariado_registrado"), negro: de100("total_general_asalariados_no_reg"), cuenta: de100("total_general_puestos_trab_no_asal") };
const [BLANCO, NEGRO, CUENTA] = Object.values(partes).map(Math.round);
if (BLANCO + NEGRO + CUENTA !== 100) falla("de cada 100 puestos");

const eph = tabla("datos/empleo/indec_eph_desocupacion.csv").filter((r) => r.eph_continua_desocupacion_total).map((r) => ({ t: r.indice_tiempo, v: Number(r.eph_continua_desocupacion_total) * 100 }));
const DESEMPLEO = Number(tabla("datos/empleo/indec_eph_tercer_trimestre_2026.csv")[0].desocupacion) * 100;
if (Math.max(...eph.filter((r) => r.t >= "2004").map((r) => r.v)) > 15 || DESEMPLEO > eph[0].v / 2) falla("no volvió a tener una crisis como la de 2002");

const TITULO = "¿Por qué no crece el empleo privado en blanco en la Argentina?"; // para la publicación: la voz no la dice
const f = (id, paso, pausa, texto, golpe, ve) => ({ id, paso, pausa, texto, golpe, ve });
const frases = [
  f("crisis", "El gancho", 450, "La Argentina no volvió a tener una crisis de desempleo como la de 2002.", "", "La desocupación de 2002 a hoy"),
  f("silencioso", "El gancho", 250, "Pero le pasó algo más silencioso:", "", "Algo más silencioso"),
  f("nocrece", "El gancho", 800, `desde ${INI.anio}, el empleo privado en blanco casi no crece.`, String(INI.anio), "El empleo privado en blanco, casi quieto"),
  f("lleva", "El gancho", 800, "Ya lleva catorce años.", "catorce", "Los catorce años"),
  f("todo", "El quiebre", 300, `Desde ${PRIMERO} hubo de todo:`, "todo", "La serie larga empieza en 1996"),
  f("cayo", "El quiebre", 0, "creció, cayó con la crisis", "cayó", "Sube hasta 1998 y cae hasta 2002"),
  f("crecia", "El quiebre", 600, "y volvió a crecer hasta 2011.", "2011", "Sube hasta 2011"),
  f("motor", "El quiebre", 250, "Después, ese motor se frenó:", "frenó", "El motor frena"),
  f("despego", "El quiebre", 700, "subió, bajó y no despegó.", "despegó", `La curva entera, con el máximo de ${n1(maximo.privado / 1000)} millones de agosto de 2023`),
  f("fecha", "El quiebre", 0, "En septiembre de 2026", "", "Septiembre de 2026"),
  f("millones", "El quiebre", 200, "había algo más de 6 millones de asalariados privados en blanco,", "6", "6 millones de asalariados privados en blanco"),
  f("mismos", "El quiebre", 800, `casi los mismos que en ${INI.anio}.`, String(INI.anio), "Los de 2012 al lado"),
  f("poblacion", "La pregunta", 400, "Pero la población siguió creciendo.", "", "Más gente"),
  f("donde", "La pregunta", 800, "¿Dónde trabaja toda esa gente?", "", "¿Dónde trabaja toda esa gente?"),
  f("publico", "El reemplazo", 500, `Desde ${INI.anio}, el empleo público creció casi un ${publico}%.`, `${publico}%`, `El empleo público, ${n1(FIN.publico / 1000)} millones de personas`),
  f("independiente", "El reemplazo", 850, `Y el trabajo independiente, un ${independiente}%, sobre todo por el monotributo.`, `${independiente}%`, `El independiente, ${n1(FIN.independiente / 1000)} millones de personas`),
  f("cien", "La foto completa", 200, "Hoy, de cada 100 puestos de trabajo,", "100", `100 puestos, de los ${n1(puestos / 1000)} millones del país`),
  f("blanco", "La foto completa", 600, `${BLANCO} son de empleados en blanco, entre empresas y Estado.`, String(BLANCO), `${n1(partes.blanco)}%, en blanco`),
  f("negro", "La foto completa", 500, `Otros ${NEGRO} son de empleados en negro.`, String(NEGRO), `${n1(partes.negro)}%, en negro`),
  f("cuenta", "La foto completa", 850, `Y los ${CUENTA} que quedan son de gente que trabaja por su cuenta.`, String(CUENTA), `${n1(partes.cuenta)}%, por su cuenta`),
  f("desempleo", "El cierre", 500, `El desempleo es del ${n1(DESEMPLEO)}%, lejos del de 2002.`, `${n1(DESEMPLEO)}%`, "El desempleo de hoy"),
  f("sigue", "El cierre", 800, "Pero el empleo privado en blanco sigue casi donde estaba hace catorce años.", "catorce", "La línea casi en el mismo lugar, año por año"),
  f("freno", "El cierre", 600, "¿Qué creés que lo frenó?", "frenó", "La pregunta"),
  ...CIERRE,
];
for (const x of frases) if (x.texto.split(/\s+/).length > 14) throw new Error(`La frase "${x.id}" es larga: partirla`);
if (frases.some((x) => x.texto.includes(";"))) throw new Error("Un texto tiene punto y coma");

// El texto tiene que ser, palabra por palabra, el que aprobó el autor
const plano = (t) => t.replace(/\s+/g, " ").trim();
const aprobado = plano(readFileSync("guiones/empleo-en-blanco-propuesta.md", "utf8").replace(/\r/g, "").split("## Voz")[1].split("\n## ")[0]);
if (plano(frases.map((x) => x.texto).join(" ")) !== aprobado) throw new Error("El texto no es el aprobado");

const variedad = problemasDeVariedad(frases, { tema: ["blanc"] }); // solo se informa: el texto está aprobado así
const enLetras = new Proxy({ 100: "cien", 3: "tres", 6: "seis", 8: "ocho" }, { get: (o, k) => o[k] ?? (/^\d{4}$/.test(String(k)) ? "dosmildoce" : /^\d+$/.test(String(k)) ? "cuarentayseis" : undefined) });
const d = duracion(frases, enLetras);
escribirParaVideo("empleo-en-blanco", {
  titulo: TITULO, conclusion: frases.find((x) => x.id === "sigue").texto, frases, temaVariedad: ["blanc"], enLetras,
  datos: {
    fuentes: { sipa: "Secretaría de Trabajo, SIPA, septiembre de 2026 (provisorio)", oede: "Secretaría de Trabajo, OEDE", puestos: "INDEC, Cuenta de generación del ingreso, segundo trimestre de 2026", desempleo: "INDEC, EPH, tercer trimestre de 2026" },
    ini: INI, fin: FIN, crece: { privado: crece("privado"), publico: crece("publico"), independiente: crece("independiente"), monotributo: crece("monotributo") }, maximo,
    serie: sipa.map(({ anio, mes, privado, publico: pu, independiente: i, monotributo }) => ({ anio, mes, privado, publico: pu, independiente: i, monotributo })),
    oede, puestos: { total: puestos, ...partes }, desempleo: DESEMPLEO, eph,
  },
});
writeFileSync("guiones/empleo-en-blanco-voz.md", `# Voz: el empleo en blanco que no crece

Lo escribe \`node scripts/guion-voz-empleo-en-blanco.mjs\`: no se edita a mano. El guion es del autor, corregido con los datos y aprobado el 26 de diciembre de 2026 ("Dale, grabá la voz").

Unos ${n0(d.reel)} segundos (${d.palabras} palabras). Para la publicación: ${TITULO}

## De corrido

${frases.map((x) => x.texto).join("\n\n")}

## Frase por frase

${tablaFrases(frases)}
`);
console.log(`${n1(d.voz)} s de voz, ${n1(d.reel)} s de video, ${d.palabras} palabras`);
console.log("Repeticiones:", variedad.join(" | "));
