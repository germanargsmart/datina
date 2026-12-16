// El reel "¿Cuánto tardaría la Argentina en duplicar lo que produce?" con el formato de los afiches (22 de diciembre de 2026).
// Reemplaza al de "2107" (guion-voz-pbi-reels.mjs, que no se toca): otra fuente, el Banco Mundial de 1975 a 2025, y otra
// cuenta. Por qué: guiones/pbi-doble-propuesta.md. Es la cuenta de un ritmo, nunca un pronóstico, y el texto lo dice.
//
// Cuarta versión (23 de diciembre de 2026): Colombia en lugar de Brasil, que no duplicó ("queda raro"). Cuatro países, cada uno
// con un auto que se armó ahí. La segunda, con Paraguay y Chile: out/pbi-duplicar/version-fitito/. La tercera, con Brasil:
// out/pbi-duplicar/version-brasil/.
//
// Uso, desde video/:  node scripts/guion-voz-pbi-duplicar.mjs
// Lee:     src/datos/pbi.json (largo.bancoMundial: PBI por persona en dólares constantes de 2015)
// Escribe: guiones/pbi-duplicar-voz.md y src/datos/pbi-duplicar*.json
import { readFileSync, writeFileSync } from "node:fs";
import { CIERRE, controlarFrases, duracion, escribirParaVideo, falla, n0, n1, tablaFrases } from "./guion-comun.mjs";

const serie = JSON.parse(readFileSync("src/datos/pbi.json", "utf8")).largo.bancoMundial;
const FIN = Math.max(...Object.keys(serie.ARG).map(Number));
const LARGO = 50;
const INI = FIN - LARGO;

// ─── Las cuentas ────────────────────────────────────────────────────────────────────────────────────────────────
// El ritmo que lleva de una punta a la otra, y los años que tarda en duplicar algo que crece a ese ritmo
const cuenta = (codigo, desde = INI, hasta = FIN) => {
  const [a, b] = [serie[codigo][desde], serie[codigo][hasta]];
  const anual = (b / a) ** (1 / (hasta - desde)) - 1;
  const exacto = Math.log(2) / Math.log(1 + anual);
  return { codigo, inicial: a, final: b, veces: b / a, anual: anual * 100, exacto, anios: Math.round(exacto), anio: hasta + Math.round(exacto) };
};
const [ARG, CHL, URY, COL] = ["ARG", "CHL", "URY", "COL"].map((c) => cuenta(c));
// El primer año en que cada uno llegó al doble de lo que producía al empezar
const duplico = (c) => Array.from({ length: LARGO }, (_, i) => INI + 1 + i).find((a) => serie[c][a] >= 2 * serie[c][INI]) ?? null;
const [D_ARG, D_CHL, D_URY, D_COL] = ["ARG", "CHL", "URY", "COL"].map(duplico);
const region = Object.keys(serie).filter((c) => serie[c][INI] && serie[c][FIN]).map((c) => cuenta(c)).sort((x, y) => y.final - x.final);
if (!(CHL.anios < URY.anios && URY.anios < COL.anios && COL.anios < ARG.anios / 2)) falla("El orden: Chile, Uruguay, Colombia y la Argentina, que tarda más del doble que cualquiera");
if (D_ARG !== null || !(D_CHL && D_CHL < D_URY && D_URY < D_COL)) falla("Chile, después Uruguay y después Colombia ya duplicaron, la Argentina no");
// Los únicos de Sudamérica que duplicaron: lo dice la explicación de por qué están estos países
const DUPLICARON = region.filter((p) => duplico(p.codigo)).map((p) => p.codigo).sort().join();
if (DUPLICARON !== "CHL,COL,PRY,URY") falla("Duplicaron solo Chile, Colombia, Paraguay y Uruguay");
// Cuánto cambia la cuenta con otros tramos de 50 años: lo dice el video, en pantalla, junto a "No es un pronóstico"
const tramos = Object.keys(serie.ARG).map(Number).filter((a) => serie.ARG[a + LARGO]).map((a) => cuenta("ARG", a, a + LARGO));
const conTramo = (t) => `${t.anios} años (de ${t.anio - t.anios - LARGO} a ${t.anio - t.anios})`;
const porAnios = [...tramos].sort((x, y) => x.anios - y.anios);
const DESDE_PANDEMIA = porAnios.filter((t) => t.anio - t.anios >= 2020);

// ─── El guion ───────────────────────────────────────────────────────────────────────────────────────────────────
const TITULO = "¿Cuánto tardaría la Argentina en duplicar lo que produce?";
const CONCLUSION = `${ARG.anios} años, si todo sigue igual`;
const frases = [
  { id: "pregunta", paso: "La pregunta", pausa: 500, texto: TITULO, golpe: "", ve: "Un Fitito celeste sobre verde. Al final arranca y se va" },
  { id: "respuesta", paso: "La respuesta", pausa: 650, texto: `Al ritmo de los últimos ${LARGO} años, le llevaría ${ARG.anios}.`, golpe: String(ARG.anios), ve: `Un tractor ara un campo de Santa Fe, y el contador sube hasta "${ARG.anios} AÑOS"` },
  { id: "llegada", paso: "La respuesta", pausa: 600, texto: `Llegaría recién en ${ARG.anio}.`, golpe: `${ARG.anio}.`, ve: `El atardecer detrás del Congreso y el año que corre hasta ${ARG.anio}` },
  { id: "medida", paso: "Qué se mide", pausa: 750, texto: "Se mide con el PBI por persona: el total del país, repartido entre todos.", golpe: "PBI", ve: '"PBI POR PERSONA": el país visto desde el satélite, que se corta en partes iguales' },
  { id: "vecinos", paso: "Los vecinos", pausa: 900, texto: `A su propio ritmo, Chile tarda ${CHL.anios} años. Uruguay, ${URY.anios}. Colombia, ${COL.anios}.`, golpe: "Chile", ve: "Cuatro autos, uno por país, y un contador de años: cada uno llega al doble en los años que tarda y la Argentina sigue en camino" },
  { id: "lograron", paso: "Quién duplicó", pausa: 950, texto: `Los tres ya lo lograron: en ${D_CHL}, en ${D_URY} y en ${D_COL}.`, golpe: "lograron:", ve: `Una fila de autos por país. Un auto es lo que producía en ${INI}, y una línea marca el doble` },
  { id: "todavia", paso: "Quién duplicó", pausa: 1200, texto: "La Argentina, todavía no.", golpe: "todavía", ve: "La fila de la Argentina: un auto y un tercio, antes de la línea" },
  { id: "entonces", paso: "Qué significa", pausa: 650, texto: `Entonces: ${ARG.anios} años, si todo sigue igual.`, golpe: "igual.", ve: `"${CONCLUSION}", con el número que sube desde atrás de la iglesia San Francisco, en Salta` },
  { id: "limite", paso: "Qué significa", pausa: 600, texto: "No es un pronóstico: es la cuenta de medio siglo.", golpe: "pronóstico:", ve: `Un colectivo antiguo frente al Congreso, de noche, y la cuenta: ${n1(Math.round(ARG.anual * 10) / 10)}% por año, de ${INI} a ${FIN}` },
  { id: "comentarios", paso: "Cierre", pausa: 400, texto: "¿Vos pensás que podemos ir más rápido?", golpe: "rápido?", ve: "Los cuatro autos pasan por una ruta de campo de Entre Ríos, entre las luces" },
  ...CIERRE,
];
const enLetras = {
  [LARGO]: "cincuenta", 119: "cientodiecinueve", 2144: "dosmilcientocuarentaycuatro", 24: "veinticuatro", 35: "treintaycinco", 39: "treintaynueve", 1995: "milnovecientosnoventaycinco", 2010: "dosmildiez", 2013: "dosmiltrece",
};
controlarFrases(frases, [TITULO, CONCLUSION], {});
const d = duracion(frases, enLetras);

const paraVideo = ({ codigo, inicial, final, veces, anual, exacto, anios, anio }) => ({ codigo, inicial, final, veces, anual, exacto, anios, anio });
escribirParaVideo("pbi-duplicar", {
  titulo: TITULO, conclusion: CONCLUSION, frases, enLetras,
  datos: { fuente: "Banco Mundial, PBI por persona en dólares constantes de 2015", ini: INI, fin: FIN, arg: paraVideo(ARG), chl: { ...paraVideo(CHL), duplico: D_CHL }, ury: { ...paraVideo(URY), duplico: D_URY }, col: { ...paraVideo(COL), duplico: D_COL }, otrosTramos: [porAnios[0].anios, porAnios.at(-1).anios] },
});
writeFileSync("guiones/pbi-duplicar-voz.md", `# Voz: ${TITULO}

Lo escribe \`node scripts/guion-voz-pbi-duplicar.mjs\`: no se edita a mano. 23 de diciembre de 2026. **Aprobado el 23 de diciembre de 2026** ("me encantó el guión" y, con Colombia, "dale, grabá las frases").

Unos ${n0(d.reel)} segundos (${d.palabras} palabras).

## De corrido

${frases.map((f) => f.texto).join("\n\n")}

## Frase por frase

${tablaFrases(frases)}

## La cuenta

Banco Mundial, PBI por persona en dólares constantes de 2015, de ${INI} a ${FIN}.

| País | ${INI} | ${FIN} | Se multiplicó por | Por año | Tarda en duplicarse | Hasta |
|---|---|---|---|---|---|---|
${[["Chile", CHL], ["Uruguay", URY], ["Colombia", COL], ["Argentina", ARG]].map(([n, p]) => `| ${n} | ${n0(p.inicial)} | ${n0(p.final)} | ${p.veces.toFixed(2).replace(".", ",")} | ${p.anual.toFixed(2).replace(".", ",")}% | ${p.anios} años | ${p.anio} |`).join("\n")}

- **El número depende del tramo:** con los ${tramos.length} tramos de ${LARGO} años que tiene la misma serie da entre ${conTramo(porAnios[0])} y ${conTramo(porAnios.at(-1))}. Los que terminan desde 2020 dan entre ${DESDE_PANDEMIA[0].anios} y ${DESDE_PANDEMIA.at(-1).anios}. Por eso la voz dice el ritmo que usa y que no es un pronóstico.
- **Cuándo duplicaron:** Chile en ${D_CHL}, Uruguay en ${D_URY} y Colombia en ${D_COL}, los primeros años con el doble de lo de ${INI}. El máximo de la Argentina es ${n1(Math.max(...Object.entries(serie.ARG).filter(([a]) => Number(a) >= INI).map(([, v]) => v)) / ARG.inicial)} veces.
- **Por qué estos países:** el autor pidió cuatro, que hayan duplicado, y cada uno tiene un auto que se armó ahí. En Sudamérica duplicaron solo Chile, Colombia, Paraguay y Uruguay. De los otros ${region.length - 1} países de Sudamérica con la serie completa (falta Guyana), solo ${region.filter((p) => p.codigo !== "ARG" && p.veces < ARG.veces).length} crecieron menos que la Argentina (Surinam y Venezuela).
`);
if (region.filter((p) => p.veces < ARG.veces).map((p) => p.codigo).sort().join() !== "SUR,VEN") falla("Solo Surinam y Venezuela crecieron menos");
console.log(`${n1(d.voz)} s de voz, ${n1(d.reel)} s de video, ${d.palabras} palabras`);
