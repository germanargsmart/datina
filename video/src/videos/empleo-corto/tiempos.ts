// Cuándo pasa cada cosa en el reel corto del empleo en blanco (27 de diciembre de 2026): todo sale de las palabras de la voz.
// C: los cortes. E: cuándo entra cada texto. Un texto que se ve entero menos de 1,2 s antes de su corte frena el armado: antesDe() lo
// adelanta apenas, y nunca más de 0,6 s respecto de su palabra
import guion from "../../datos/empleo-en-blanco-corto-voz.json";
import tiempos from "../../datos/empleo-en-blanco-corto-40s-grave-palabras-final.json";
import type { VozEditada } from "../natalidad40/tiempos";
import { enOrden, tiemposDeVoz } from "../otros-datos/voz";
import { duracionCierreSitio, momentosCierreSitio } from "../pbi-reels/cierre-sitio";

export const VOZ = tiempos as unknown as VozEditada;
export const ARCHIVO_VOZ = "voz/empleo-en-blanco-corto-40s-grave-final.wav";
const { cue } = tiemposDeVoz(guion.frases, VOZ, "guiones/empleo-en-blanco-corto-voz.md");
export const M = {
  choco: cue("techo", "chocó"), techo: cue("techo", "techo"), invisible: cue("techo", "invisible"),
  noLogra: cue("seis", "no"), seis: cue("seis", "6"), deEmpleos: cue("seis", "de", 2),
  mientras: cue("poblacion", "Mientras"), siguio: cue("poblacion", "siguió"), creciendo: cue("poblacion", "creciendo"), durante: cue("poblacion", "durante"),
  sector: cue("lugar", "el"), quedo: cue("lugar", "quedó"), mismo: cue("lugar", "mismo"),
  como: cue("como", "¿Cómo"), para: cue("como", "para"), desempleo: cue("como", "el", 2), que: cue("desempleo", "que"), n83: cue("desempleo", "8,3%"),
  respuesta: cue("respuesta", "La"), otro: cue("respuesta", "otro"), trabajo: cue("nocrearon", "el"), noCrearon: cue("nocrearon", "que"), empresas: cue("nocrearon", "las"),
  sumaron: cue("sumaron", "lo"), estado: cue("sumaron", "Estado"), yEl: cue("sumaron", "y"), mono: cue("sumaron", "monotributo"), crecio: cue("mono", "que"), n66: cue("mono", "66%"), desde: cue("mono", "desde"),
  mira: cue("mapa", "Mirá"), partido: cue("mapa", "partido"), mapa: cue("mapa", "el"), cada: cue("cien", "de"), cien: cue("cien", "100"),
  menos: cue("blanco", "menos"), mitad: cue("blanco", "la"), n48: cue("blanco", "48"), n25: cue("negro", "25"), n27: cue("cuenta", "27"),
  son: cue("catorce", "Son"), catorce: cue("catorce", "catorce"), casi: cue("catorce", "casi"), empleo: cue("catorce", "empleo"),
  pregunta: cue("traba", "¿Qué"), traba: cue("traba", "traba"), masHoy: cue("traba", "más"), contratar: cue("traba", "contratar"), enBlanco: cue("traba", "en"), enLa: cue("traba", "en", 2), leemos: cue("leemos", "Te"),
};
enOrden(Object.values(M));
export const FIN = momentosCierreSitio(cue);
export const DURACION = duracionCierreSitio(VOZ, FIN);
export const C = {
  techo: 0, seis: M.noLogra - 3, poblacion: M.mientras - 4, lugar: M.sector - 4, desempleo: M.como - 4, respuesta: M.respuesta - 4,
  sumaron: M.sumaron - 4, mapa: M.mira - 4, cien: M.cien - 3, catorce: M.son - 4, pregunta: M.pregunta - 4,
};
export type IdEscena = keyof typeof C;
export const ESCENAS = Object.keys(C) as IdEscena[];
export const hastaDe = (id: IdEscena) => { const s = ESCENAS[ESCENAS.indexOf(id) + 1]; return s ? C[s] : FIN.desde; };
const LLEGA = 8, LECTURA = 36; // lo que tarda un texto en quedar en su lugar, y 1,2 s
const antesDe = (id: IdEscena, en: number) => {
  const tope = hastaDe(id) - LECTURA - LLEGA;
  if (en - tope > 18) throw new Error(`En ${id}, un texto tendría que entrar ${en - tope} cuadros antes que su palabra`);
  return Math.min(en, tope);
};
export const E = {
  seis: { noLogra: C.seis, millones: M.seis, de: M.deEmpleos, a2012: C.seis + 6, a2026: M.seis + 2 },
  poblacion: { mientras: C.poblacion, siguio: M.siguio, creciendo: M.creciendo, durante: antesDe("poblacion", M.durante) },
  lugar: { sector: C.lugar, quedo: M.quedo, mismo: antesDe("lugar", M.mismo), ini: C.lugar + 4, fin: antesDe("lugar", M.mismo) },
  desempleo: { como: C.desempleo, para: M.para, desempleo: M.desempleo, que: M.que, p83: M.n83 },
  respuesta: { respuesta: C.respuesta, otro: M.otro, trabajo: M.trabajo, noCrearon: M.noCrearon, empresas: antesDe("respuesta", M.empresas) },
  sumaron: { sumaron: C.sumaron, yEl: M.yEl, crecio: M.crecio, p66: M.n66, desde: M.desde, privado: C.sumaron + 26, publico: M.estado + 26 },
  mapa: { mira: C.mapa, partido: M.partido, mapa: antesDe("mapa", M.mapa) },
  cien: { cada: C.cien, cien: C.cien + 1, menos: M.menos, mitad: M.mitad, n48: M.n48, n25: M.n25, n27: M.n27 },
  catorce: { son: C.catorce, catorce: M.catorce, anios: M.catorce + 4, casi: M.casi, empleo: M.empleo, a2012: C.catorce + 2, a2026: M.catorce + 16 },
  pregunta: { que: C.pregunta, traba: M.traba, masHoy: M.masHoy, contratar: M.contratar, enBlanco: M.enBlanco, enLa: M.enLa, leemos: antesDe("pregunta", M.leemos) },
};
const cortos = Object.entries(E).flatMap(([id, textos]) => Object.entries(textos).map(([t, en]) => [`${id}.${t}`, hastaDe(id as IdEscena) - en - LLEGA] as const)).filter(([, d]) => d < LECTURA);
if (cortos.length) throw new Error(`Se ven enteros menos de 1,2 s: ${cortos.map(([t, d]) => `${t} (${d} cuadros)`).join(", ")}`);
