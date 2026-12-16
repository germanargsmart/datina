// "El lugar donde nacés puede definir cuántos años vivís" (27 de diciembre de 2026, tercera toma, con las cifras redondas): el guion es del autor, ajustado donde los
// datos no lo sostenían y aprobado por él. Los cambios y sus motivos: guiones/esperanza-vida-propuesta.md
//
// Uso, desde video/:  node scripts/guion-voz-esperanza-vida.mjs
// Lee:     del sitio, esperanza_vida_provincias.csv y cobertura_tipo_provincias.csv
// Escribe: guiones/esperanza-vida-voz.md y src/datos/esperanza-vida*.json
import { readFileSync, writeFileSync } from "node:fs";
import { CIERRE, controlarFrases, duracion, escribirParaVideo, falla, n0, n1, tabla, tablaFrases } from "./guion-comun.mjs";

const de = (ruta, codigo) => tabla(ruta).find((r) => r.codigo_indec === codigo) ?? falla(`Falta ${codigo} en ${ruta}`);
const vida = (codigo) => Number(de("../sitio/datos/esperanza_vida_provincias.csv", codigo).total);
const jurisdicciones = tabla("../sitio/datos/esperanza_vida_provincias.csv").filter((r) => r.codigo_indec !== "00").map((r) => ({ codigo: r.codigo_indec, territorio: r.territorio, anios: Number(r.total) }));
const FIN = { periodo: "2022", caba: vida("02"), chaco: vida("22") };
const brecha = FIN.caba - FIN.chaco, entero = Math.floor(brecha);
if (brecha - entero < 0.1) falla(`llega a más de ${entero} años`);
if (jurisdicciones.some((r) => r.anios > FIN.caba || r.anios < FIN.chaco)) falla("la más alta es la de CABA y la más baja la de Chaco");

const sinCobertura = (codigo) => Number(de("../sitio/datos/cobertura_tipo_provincias.csv", codigo).sin_cobertura);
// En positivo, los que la tienen: pedido del autor del 27 de diciembre de 2026
const conCobertura = (codigo) => { const r = de("../sitio/datos/cobertura_tipo_provincias.csv", codigo); return Number((Number(r.obra_social_prepaga) + Number(r.plan_estatal)).toFixed(2)); };
const CHACO = Math.round(conCobertura("22")), CABA = Math.round(conCobertura("02"));
if (!(CABA - CHACO > 30)) falla("dos realidades muy distintas");

const TITULO = "¿Se vive lo mismo en toda la Argentina?"; // para la publicación: la voz no la dice
const f = (id, paso, pausa, texto, golpe, ve) => ({ id, paso, pausa, texto, golpe, ve });
const frases = [
  f("nacer", "El gancho", 700, "En la Argentina, el lugar donde nacés puede definir cuántos años vivís.", "", "El lugar donde nacés puede definir cuántos años vivís"),
  f("exageracion", "El gancho", 350, "No es una exageración:", "", "No es una exageración"),
  f("indec", "El gancho", 0, "según los datos del INDEC,", "", "INDEC, 2022, por jurisdicción de residencia"),
  f("siete", "El gancho", 850, `la diferencia en la esperanza de vida llega a más de ${entero} años.`, String(entero), `Esperanza de vida, más de ${entero} años de diferencia`),
  f("condicion", "Los datos", 200, `Si la mortalidad se mantuviera como en ${FIN.periodo},`, FIN.periodo, `Si la mortalidad se mantuviera como en ${FIN.periodo}`),
  f("nacida", "Los datos", 0, "una persona nacida en la Ciudad de Buenos Aires", "", "Ciudad de Buenos Aires"),
  f("caba", "Los datos", 600, `viviría, en promedio, ${n0(FIN.caba)} años.`, n0(FIN.caba), `${n0(FIN.caba)} años, en promedio`),
  f("chaco", "Los datos", 950, `En Chaco, ${n0(FIN.chaco)}.`, n0(FIN.chaco), `Chaco, ${n0(FIN.chaco)} años`),
  f("cambia", "La salud", 500, "¿Qué más cambia entre un lugar y el otro?", "", "¿Qué más cambia?"),
  f("cobertura", "La salud", 600, "La cobertura de salud.", "", "La cobertura de salud. Con obra social, prepaga o plan estatal. Censo 2022"),
  f("lugar", "La salud", 0, "En la Ciudad de Buenos Aires,", "", "El mapa de la Ciudad se entinta"),
  f("cien", "La salud", 700, `la tienen ${CABA} de cada 100 personas.`, String(CABA), `${CABA} de cada 100 en la Ciudad de Buenos Aires`),
  f("cien-chaco", "La salud", 1100, `En Chaco, ${CHACO}.`, String(CHACO), `${CHACO} de cada 100 en Chaco`),
  f("realidades", "El cierre", 750, "Dos realidades muy distintas dentro del mismo país.", "", "Dos realidades muy distintas dentro del mismo país"),
  f("pregunta", "El cierre", 600, `¿Vos qué creés que pesa en esos ${entero} años?`, String(entero), "La pregunta. Estos datos no muestran la causa"),
  ...CIERRE,
];
const temaVariedad = ["vida"];
controlarFrases(frases, [TITULO], { tema: temaVariedad });

// El texto tiene que ser, palabra por palabra, el que aprobó el autor
const plano = (t) => t.replace(/\s+/g, " ").trim();
const aprobado = plano(readFileSync("guiones/esperanza-vida-propuesta.md", "utf8").replace(/\r/g, "").split("### Voz\n")[1].split("\n### ")[0]);
if (plano(frases.map((x) => x.texto).join(" ")) !== aprobado) throw new Error("El texto no es el aprobado");

const enLetras = { 1980: "milnovecientosochenta", 2009: "dosmilnueve", 2022: "dosmilveintidos", 100: "cien", 79: "setentaynueve", 72: "setentaydos", 84: "ochentaycuatro", 48: "cuarentayocho", 8: "ocho", 7: "siete", 4: "cuatro", 1: "uno" };
const d = duracion(frases, enLetras);
escribirParaVideo("esperanza-vida", {
  titulo: TITULO, conclusion: `La diferencia en la esperanza de vida llega a más de ${entero} años.`, frases, temaVariedad, enLetras,
  datos: { fuentes: { vida: "INDEC, tablas de mortalidad, por jurisdicción de residencia", cobertura: "INDEC, Censo 2022" }, fin: FIN, jurisdicciones, sinCobertura: { caba: sinCobertura("02"), chaco: sinCobertura("22") }, conCobertura: { caba: conCobertura("02"), chaco: conCobertura("22") } },
});
writeFileSync("guiones/esperanza-vida-voz.md", `# Voz: la esperanza de vida según el lugar

Lo escribe \`node scripts/guion-voz-esperanza-vida.mjs\`: no se edita a mano. El guion es del autor, ajustado con los datos y aprobado el 27 de diciembre de 2026.

Unos ${n0(d.reel)} segundos (${d.palabras} palabras). Para la publicación: ${TITULO}

## De corrido

${frases.map((x) => x.texto).join("\n\n")}

## Frase por frase

${tablaFrases(frases)}
`);
console.log(`${n1(d.voz)} s de voz, ${n1(d.reel)} s de video, ${d.palabras} palabras`);
