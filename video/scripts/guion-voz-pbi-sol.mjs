// "¿Cuánto tardaría la Argentina en duplicar lo que produce por persona?", el guion del sol (25 de diciembre de 2026).
// El autor, sobre el de la carrera: "mencionas el pib pero no decís que es o qué se toma", "tampoco es qué implica crecer o
// duplicar lo que produce, se traduce en riqueza? mejora de nivel de vida?". Las frases se cambiaron con lectores sin
// contexto. Lo que retienen es "69 años más": con "un tercio" calculaban 150 y con 119 creían que se contradecía. Por eso la voz
// dice el promedio por año y los años que faltan, y ni el tercio ni el 119. La definición del PBI, dicha, era donde dejaban de
// mirar: va escrita en pantalla. El orden lo pidió el autor: "pondría primero que argentina lleva 50 años y todavía no lo logró".
//
// Uso, desde video/:  node scripts/guion-voz-pbi-sol.mjs
// Lee:     src/datos/pbi.json (largo.bancoMundial: PBI por persona en dólares constantes de 2015)
// Escribe: guiones/pbi-sol-voz.md y src/datos/pbi-sol*.json
import { readFileSync, writeFileSync } from "node:fs";
import { CIERRE, controlarFrases, duracion, escribirParaVideo, falla, n0, n1, tablaFrases } from "./guion-comun.mjs";

const serie = JSON.parse(readFileSync("src/datos/pbi.json", "utf8")).largo.bancoMundial;
const FIN = Math.max(...Object.keys(serie.ARG).map(Number)), LARGO = 50, INI = FIN - LARGO;
const cuenta = (codigo) => {
  const [a, b] = [serie[codigo][INI], serie[codigo][FIN]];
  const duplico = Array.from({ length: LARGO }, (_, i) => INI + 1 + i).find((x) => serie[codigo][x] >= 2 * a) ?? null;
  return { codigo, inicial: a, final: b, veces: b / a, anual: ((b / a) ** (1 / LARGO) - 1) * 100, duplico, anios: duplico ? duplico - INI : null };
};
const [CHL, URY, COL, arg] = ["CHL", "URY", "COL", "ARG"].map(cuenta);
const total = (veces, largo = LARGO) => (Math.log(2) / Math.log(veces)) * largo;
const exacto = total(arg.veces), TOTAL = Math.round(exacto);
const ARG = { ...arg, exacto, anios: TOTAL, anio: INI + TOTAL, faltan: TOTAL - LARGO };
if (arg.duplico !== null || !(CHL.anios < URY.anios && URY.anios < COL.anios && COL.anios < LARGO)) falla("Chile, después Uruguay y después Colombia ya duplicaron, la Argentina no");
for (const p of [CHL, URY, COL]) for (let a = p.duplico; a <= FIN; a++) if (serie[p.codigo][a] < 2 * p.inicial) falla(`${p.codigo} volvió a quedar debajo del doble en ${a}`);
if (Math.abs(arg.veces - 4 / 3) > 0.02) falla("La Argentina creció un tercio");
// Cuánto cambia con otros tramos de 50 años: va en pantalla, en "No es un pronóstico"
const tramos = Object.keys(serie.ARG).map(Number).filter((a) => serie.ARG[a + LARGO]).map((a) => Math.round(total(serie.ARG[a + LARGO] / serie.ARG[a]))).sort((x, y) => x - y);

const TITULO = "¿Cuánto tardaría la Argentina en duplicar lo que produce por persona?";
const CONCLUSION = `Entonces: a ese ritmo, le faltarían ${ARG.faltan} años más para duplicarlo.`;
const frases = [
  { id: "pregunta", paso: "La pregunta", pausa: 950, texto: TITULO, golpe: "", ve: "La pregunta, con el sol a un tercio del aro" },
  { id: "lleva", paso: "La Argentina", pausa: 1250, texto: `Lleva ${LARGO} años, desde ${INI}, y todavía no lo logró.`, golpe: String(LARGO), ve: "El sol de la Argentina arranca como un punto, crece y no llena el aro" },
  { id: "chile", paso: "Los que llegaron", pausa: 1000, texto: `Chile lo hizo en ${CHL.anios}.`, golpe: String(CHL.anios), ve: `El sol de Chile llena su aro en el año ${CHL.anios}` },
  { id: "uruguay", paso: "Los que llegaron", pausa: 650, texto: `Uruguay, en ${URY.anios}.`, golpe: String(URY.anios), ve: `Uruguay, ${URY.anios}, en grande (${URY.duplico})` },
  { id: "colombia", paso: "Los que llegaron", pausa: 1200, texto: `Colombia, en ${COL.anios}.`, golpe: String(COL.anios), ve: `Colombia, ${COL.anios}, en grande (${COL.duplico})` },
  { id: "importa", paso: "Por qué importa", pausa: 560, texto: "Esto importa porque, cuando un país produce más por persona,", golpe: "más", ve: "PRODUCE MÁS, con el sol que sube sobre la ciudad" },
  { id: "vida", paso: "Por qué importa", pausa: 150, texto: "suelen mejorar los ingresos y el nivel de vida,", golpe: "vida,", ve: "Los ingresos y el nivel de vida" },
  { id: "igual", paso: "Por qué importa", pausa: 700, texto: "aunque no a todos por igual.", golpe: "", ve: "La misma frase, en un cartel" },
  { id: "ritmos", paso: "El ritmo", pausa: 450, texto: `El PBI por habitante de Chile creció ${n0(CHL.anual)}% por año, en promedio.`, golpe: `${n0(CHL.anual)}%`, ve: "El sol de Chile. Escrito: lo que genera el país en un año, dividido por su población" },
  { id: "ritmo", paso: "El ritmo", pausa: 1000, texto: `El de la Argentina, ${n1(ARG.anual)}%.`, golpe: `${n1(ARG.anual)}%.`, ve: "Al lado, el sol de la Argentina" },
  { id: "entonces", paso: "La respuesta", pausa: 1300, texto: CONCLUSION, golpe: String(ARG.faltan), ve: `El sol crece hasta el aro mientras los años corren de ${FIN} a ${ARG.anio}. Debajo, "No es un pronóstico"` },
  { id: "comentarios", paso: "Cierre", pausa: 400, texto: "¿Vos pensás que podemos llegar antes?", golpe: "antes?", ve: "La pregunta, con el amanecer" },
  ...CIERRE,
];
const enLetras = { 0: "cerocoma", 3: "tres", 6: "seis", [LARGO]: "cincuenta", 1975: "milnovecientossetentaycinco", 20: "veinte", 35: "treintaycinco", 38: "treintayocho", 2094: "dosmilnoventaycuatro", 119: "cientodiecinueve", 69: "sesentaynueve" };
controlarFrases(frases, [TITULO, CONCLUSION], { tema: ["duplicar"] });
const d = duracion(frases, enLetras);
const datos = { fuente: "Banco Mundial, PBI por persona en dólares constantes de 2015", ini: INI, fin: FIN, arg: ARG, chl: CHL, ury: URY, col: COL, otrosTramos: [tramos[0], tramos.at(-1)] };
escribirParaVideo("pbi-sol", { titulo: TITULO, conclusion: CONCLUSION, frases, temaVariedad: ["duplicar"], enLetras, datos });
writeFileSync("guiones/pbi-sol-voz.md", `# Voz: ${TITULO}

Lo escribe \`node scripts/guion-voz-pbi-sol.mjs\`: no se edita a mano. 25 de diciembre de 2026. El autor lo aprobó ese día ("dale, grabá la voz y armá el video"), con el orden que pidió: primero la Argentina, después la región y por qué importa.

Unos ${n0(d.reel)} segundos (${d.palabras} palabras).

## De corrido

${frases.map((f) => f.texto).join("\n\n")}

## Frase por frase

${tablaFrases(frases)}

## La cuenta

Banco Mundial, PBI por persona en dólares constantes de 2015, de ${INI} a ${FIN}.

| País | ${INI} | ${FIN} | Se multiplicó por | Llegó al doble | Años desde ${INI} |
|---|---|---|---|---|---|
${[["Chile", CHL], ["Uruguay", URY], ["Colombia", COL]].map(([n, p]) => `| ${n} | ${n0(p.inicial)} | ${n0(p.final)} | ${p.veces.toFixed(2).replace(".", ",")} | ${p.duplico} | ${p.anios} |`).join("\n")}
| Argentina | ${n0(ARG.inicial)} | ${n0(ARG.final)} | ${ARG.veces.toFixed(2).replace(".", ",")} | ${ARG.anio}, al ritmo promedio (${ARG.anual.toFixed(2).replace(".", ",")}% por año) | ${TOTAL} |

- **El crecimiento es compuesto:** cada año se crece sobre lo ya crecido. Por eso, con un tercio en ${LARGO} años, el doble llega a los ${TOTAL} y no a los 150.
- **Por qué ${INI}:** son los últimos ${LARGO} años de la serie. Con otros años de partida cercanos (1973 a 1977) el orden no cambia: Chile da de 19 a 24 años, Uruguay de 34 a 36 y Colombia de 37 a 39.
- **Con otros tramos de ${LARGO} años** de la misma serie, la cuenta de la Argentina da entre ${tramos[0]} y ${tramos.at(-1)} años.
`);
console.log(`${n1(d.voz)} s de voz, ${n1(d.reel)} s de video, ${d.palabras} palabras`, datos);
