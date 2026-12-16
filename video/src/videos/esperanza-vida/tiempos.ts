// Cuándo pasa cada cosa en el reel de la esperanza de vida (27 de diciembre de 2026): todo sale de las palabras de la voz, en cuadros.
// C: los cortes. E: cuándo entra cada texto. Un texto que se ve entero menos de 1,2 s antes de su corte frena el armado
import guion from "../../datos/esperanza-vida-voz.json";
import tiempos from "../../datos/esperanza-vida-40s-grave-palabras-final.json";
import type { VozEditada } from "../natalidad40/tiempos";
import { enOrden, tiemposDeVoz } from "../otros-datos/voz";
import { duracionCierreSitio, momentosCierreSitio } from "../pbi-reels/cierre-sitio";

export const VOZ = tiempos as unknown as VozEditada;
export const ARCHIVO_VOZ = "voz/esperanza-vida-40s-grave-final.wav";
const { cue } = tiemposDeVoz(guion.frases, VOZ, "guiones/esperanza-vida-voz.md");
export const M = {
  no: cue("exageracion", "No"), segun: cue("indec", "según"), diferencia: cue("siete", "la"), mas: cue("siete", "más"), siete: cue("siete", "7"),
  si: cue("condicion", "Si"), n79: cue("caba", "79"), n72: cue("chaco", "72"),
  que: cue("cambia", "¿Qué"), un: cue("cambia", "un"), otro: cue("cambia", "el"), cobertura: cue("cobertura", "La"),
  laTienen: cue("cien", "la"), n84: cue("cien", "84"), enChaco: cue("cien-chaco", "En"), n48: cue("cien-chaco", "48"),
  dos: cue("realidades", "Dos"), dentro: cue("realidades", "dentro"),
  vos: cue("pregunta", "¿Vos"), pesa: cue("pregunta", "que"), siete2: cue("pregunta", "7"), leemos: cue("leemos", "Te"),
};
enOrden(Object.values(M));
export const FIN = momentosCierreSitio(cue);
export const DURACION = duracionCierreSitio(VOZ, FIN);
export const C = { campo: 0, camina: M.si - 6, mapas: M.que - 6, pregunta: M.vos - 6 };
/** Cuándo termina cada tanda de textos: dentro de una escena, el texto que sigue tapa al anterior */
const TANDAS = {
  campo: [0, C.camina], camina: [C.camina, C.mapas], cambia: [C.mapas, M.cobertura], cobertura: [M.cobertura, M.dos - 6], pais: [M.dos - 6, C.pregunta], pregunta: [C.pregunta, FIN.desde],
} as const;
const LLEGA = 6, LECTURA = 36; // lo que tarda un texto en quedar en su lugar, y 1,2 s
const antesDe = (hasta: number, en: number) => {
  const tope = hasta - LECTURA - LLEGA;
  if (en - tope > 18) throw new Error(`Un texto tendría que entrar ${en - tope} cuadros antes que su palabra`);
  return Math.min(en, tope);
};
export const E = {
  campo: { no: M.no - 3, segun: M.segun, diferencia: M.diferencia, mas: M.mas },
  camina: { n79: M.n79, n72: M.n72, resta: antesDe(C.mapas, M.n72 + 22) },
  cambia: { que: C.mapas, un: antesDe(M.cobertura, M.un), otro: antesDe(M.cobertura, M.otro) },
  cobertura: { titulo: M.cobertura, pie: M.cobertura + 8, laTienen: M.laTienen, n84: M.n84, enChaco: M.enChaco, n48: M.n48 },
  pais: { dos: M.dos - 6, dentro: antesDe(C.pregunta, M.dentro) },
  pregunta: { vos: C.pregunta, pesa: M.pesa, siete: M.siete2, leemos: antesDe(FIN.desde, M.leemos) },
};
const cortos = Object.entries(E).flatMap(([id, textos]) => Object.entries(textos).map(([t, en]) => [`${id}.${t}`, TANDAS[id as keyof typeof TANDAS][1] - en - LLEGA] as const)).filter(([, d]) => d < LECTURA);
if (cortos.length) throw new Error(`Se ven enteros menos de 1,2 s: ${cortos.map(([t, d]) => `${t} (${d} cuadros)`).join(", ")}`);
