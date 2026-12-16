// "¿Cuántos días del año trabajás para el Estado?" (29 de diciembre de 2026): las dos versiones de la voz, la del autor y la recortada.
// El autor: "grabá las versiones" y "No saques estos y otros datos [...] y usa te leemos, siempre, nunca saques esto por más que te pase un
// guión sin eso": el cierre es CIERRE, el mismo de todos los videos.
// Uso, desde video/:  node scripts/guion-voz-impuestos-dias.mjs
// Escribe: guiones/impuestos-dias-voz.md y, de cada versión, src/datos/impuestos-<autor|recorte>-voz.json y -palabras-borrador.json
import { writeFileSync } from "node:fs";
import { CIERRE, duracion, escribirParaVideo, falla, n0 } from "./guion-comun.mjs";
import { problemasDeVariedad } from "./variedad.mjs";

// Las cifras que muestra el video (src/datos/impuestos-dias.json).
// IARAF, 1 de julio de 2026, caso 1 (familia tipo, bruto de $2.058.400 con aguinaldo). Las cuentas: guiones/impuestos-dias-propuesta.md
const PARTE = 49.2, ANIO = 365, DIAS = Math.round((PARTE / 100) * ANIO), ANTES = 120, REPARTO = { nacion: 139, provincias: 27, municipios: 14 }, BRUTO = 2058400;
if (DIAS !== 180) falla("unos 180 días");
if (ANTES !== 31 + 28 + 31 + 30) falla("enero, febrero, marzo y abril");
if (DIAS - ANTES < 31 + 25 || DIAS - ANTES > 61) falla("mayo y casi todo junio");
if (Object.values(REPARTO).reduce((a, b) => a + b) !== DIAS || REPARTO.nacion <= DIAS / 2) falla("la mayor parte va a la Nación");
const fecha = new Date(Date.UTC(2026, 0, DIAS + 1));
if (fecha.getUTCMonth() !== 5 || fecha.getUTCDate() !== 30) falla("el 30 de junio");

const f = (id, pausa, texto, ve) => ({ id, paso: "", pausa, texto, golpe: "", ve });
const PREGUNTA = f("pregunta", 550, "¿Cuántos días del año trabajás para el Estado?", "1-portada");
const FINAL = [f("junio", 700, "Recién el 30 de junio empezás a trabajar para vos.", "5-final"), f("parece", 500, "¿Te parece mucho, poco o lo justo?", "5-final"),
  ...CIERRE.map((x) => (x.id === "leemos" ? { ...x, pausa: 600 } : x))]; // con 250 ms sonaba "Te leemos estos y otros datos"
const MESES = "Enero, febrero, marzo y abril se van antes de que cobres";
const MAYO = f("mayo", 650, "Mayo y casi todo junio se consumen en cada compra, con impuestos metidos en los precios, como el IVA.", "3-mayo-junio");
const VERSIONES = {
  autor: [PREGUNTA,
    f("fichas", 500, `Para un sueldo bruto de dos millones de pesos, la respuesta está en este laberinto de ${ANIO} fichas, una por cada día del año.`, "1-portada"),
    f("imagina", 450, "Imaginá que todos los impuestos y aportes se pagan juntos desde el primero de enero.", "2-enero-abril"),
    f("meses", 600, `${MESES}, entre lo que te descuentan y lo que paga tu empleador por tenerte en blanco.`, "2-enero-abril"), MAYO,
    f("total", 650, `Son unos ${DIAS} días en total.`, "3-mayo-junio"),
    f("nacion", 450, "La mayor parte va a la Nación, sobre todo a jubilaciones, junto con los aportes a las obras sociales.", "4-reparto"),
    f("resto", 700, "El resto se reparte entre provincias y municipios, con lo que también se sostienen escuelas y hospitales.", "4-reparto"), ...FINAL],
  recorte: [PREGUNTA,
    f("fichas", 500, `Para un sueldo bruto de dos millones de pesos, la respuesta está en este laberinto: ${ANIO} fichas, una por día.`, "1-portada"),
    f("imagina", 450, "Imaginá que los impuestos y aportes se pagan juntos, desde el comienzo.", "2-enero-abril"),
    f("meses", 600, `${MESES}: lo que te descuentan y lo que paga tu empleador por tenerte en blanco.`, "2-enero-abril"), MAYO,
    f("total", 650, `Son unos ${DIAS} días.`, "3-mayo-junio"),
    f("nacion", 450, "La mayor parte va a la Nación, sobre todo a jubilaciones, y a las obras sociales.", "4-reparto"),
    f("resto", 700, "El resto, a provincias y municipios, que también sostienen escuelas y hospitales.", "4-reparto"), ...FINAL],
};
const enLetras = { 365: "trescientossesentaycinco", 180: "cientoochenta", 30: "treinta" };
let md = "# Voz: cuántos días del año trabajás para el Estado\n\nLo escribe `node scripts/guion-voz-impuestos-dias.mjs`: no se edita a mano.\n";
for (const [v, frases] of Object.entries(VERSIONES)) {
  if (frases.some((x) => x.texto.includes(";"))) throw new Error("Un texto tiene punto y coma");
  const d = duracion(frases, enLetras), problemas = problemasDeVariedad(frases, { tema: ["estad"] }); // se informa: el texto es del autor
  escribirParaVideo(`impuestos-${v}`, { titulo: PREGUNTA.texto, conclusion: FINAL[0].texto, frases, temaVariedad: ["estad"], enLetras });
  md += `\n## ${v === "autor" ? "La del autor" : "La recortada"} (${d.palabras} palabras)\n\n${frases.map((x) => x.texto).join("\n")}\n`;
  console.log(v, `${d.palabras} palabras, voz de unos ${n0(d.voz)} s`, problemas);
}
writeFileSync("guiones/impuestos-dias-voz.md", md);
writeFileSync("src/datos/impuestos-dias.json", JSON.stringify({
  nota: "Transcripto a mano el 29/12/2026: no está en el sitio. 'dias' es la cifra del IARAF. 'antes' y 'reparto' son cuentas propias con sus alícuotas (guiones/impuestos-dias-propuesta.md).",
  fuente: "IARAF", fecha: "2026-07-01", caso: "Familia tipo, un sueldo bruto con aguinaldo", bruto: BRUTO, parte: PARTE, anio: ANIO, dias: DIAS, antes: ANTES, reparto: REPARTO,
}, null, 2) + "\n");
