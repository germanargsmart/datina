// "¿Cuánto tardaría la Argentina en duplicar lo que produce por persona?", el guion de la carrera (24 de diciembre de 2026).
// Reemplaza al de guion-voz-pbi-duplicar.mjs, que mezclaba dos cuentas (Chile "tarda 24", un promedio, y "lo logró en 1995", que
// son 20 desde 1975) y explicaba al final cómo se mide. Acá hay una sola: todos arrancan en 1975 y se cuenta cuántos años le
// lleva a cada uno llegar al doble. Los que llegaron van en pasado y solo la Argentina en condicional. El autor: "dale, grabá la
// voz con la carrera". Antes de grabar lo escucharon lectores que no conocían el tema: de ahí salen "empecemos a contar",
// "lo duplicó" y "los 50 que ya pasaron y 69 más" (con "2094" y "119" solos, parecía una contradicción).
//
// Uso, desde video/:  node scripts/guion-voz-pbi-duplicar-carrera.mjs
// Lee:     src/datos/pbi.json (largo.bancoMundial: PBI por persona en dólares constantes de 2015)
// Escribe: guiones/pbi-duplicar-carrera-voz.md y src/datos/pbi-duplicar-carrera*.json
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
const CONCLUSION = `Entonces: tardaría ${TOTAL} años en total.`;
const frases = [
  { id: "pregunta", paso: "La pregunta", pausa: 500, texto: TITULO, golpe: "", ve: "La pregunta y, abajo, qué se mide: PBI por persona" },
  { id: "largada", paso: "La largada", pausa: 600, texto: `Empecemos a contar en ${INI}.`, golpe: `${INI}.`, ve: `${INI}: los cuatro países arrancan de lo mismo` },
  { id: "chile", paso: "Los que llegaron", pausa: 700, texto: `Chile lo duplicó en ${CHL.anios} años.`, golpe: String(CHL.anios), ve: `Chile, ${CHL.anios} años, en ${CHL.duplico}` },
  { id: "otros", paso: "Los que llegaron", pausa: 900, texto: `Uruguay, en ${URY.anios}. Colombia, en ${COL.anios}.`, golpe: String(URY.anios), ve: `Uruguay, ${URY.anios} (${URY.duplico}). Colombia, ${COL.anios} (${COL.duplico})` },
  { id: "argentina", paso: "La Argentina", pausa: 1000, texto: `La Argentina ya lleva ${LARGO} y todavía le falta: creció un tercio.`, golpe: "tercio.", ve: `La Argentina en ${FIN}, un tercio arriba de ${INI} y lejos del doble` },
  { id: "llegada", paso: "La Argentina", pausa: 900, texto: `A ese ritmo, llegaría al doble en ${ARG.anio}.`, golpe: `${ARG.anio}.`, ve: `Los años corren hasta ${ARG.anio}. Se lee "${n1(ARG.anual)}% por año, en promedio"` },
  { id: "entonces", paso: "La respuesta", pausa: 600, texto: CONCLUSION, golpe: String(TOTAL), ve: `${TOTAL} años` },
  { id: "resto", paso: "La respuesta", pausa: 1300, texto: `Los ${LARGO} que ya pasaron y ${ARG.faltan} más.`, golpe: String(ARG.faltan), ve: `${LARGO} y ${ARG.faltan}, a escala. Debajo, "No es un pronóstico" y entre cuánto da con otros períodos` },
  { id: "comentarios", paso: "Cierre", pausa: 400, texto: "¿Vos pensás que podemos llegar antes?", golpe: "antes?", ve: "La pregunta" },
  ...CIERRE,
];
const enLetras = { [LARGO]: "cincuenta", 1975: "milnovecientossetentaycinco", 20: "veinte", 35: "treintaycinco", 38: "treintayocho", 2094: "dosmilnoventaycuatro", 119: "cientodiecinueve", 69: "sesentaynueve" };
controlarFrases(frases, [TITULO, CONCLUSION], { tema: ["duplicar"] });
const d = duracion(frases, enLetras);
const datos = { fuente: "Banco Mundial, PBI por persona en dólares constantes de 2015", ini: INI, fin: FIN, arg: ARG, chl: CHL, ury: URY, col: COL, otrosTramos: [tramos[0], tramos.at(-1)] };
escribirParaVideo("pbi-duplicar-carrera", { titulo: TITULO, conclusion: CONCLUSION, frases, temaVariedad: ["duplicar"], enLetras, datos });
writeFileSync("guiones/pbi-duplicar-carrera-voz.md", `# Voz: ${TITULO}

Lo escribe \`node scripts/guion-voz-pbi-duplicar-carrera.mjs\`: no se edita a mano. 24 de diciembre de 2026. El autor eligió la carrera ("dale, grabá la voz con la carrera"). Las frases aclaradas después salen de la prueba con lectores.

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
