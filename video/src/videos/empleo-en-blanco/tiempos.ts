// Cuándo pasa cada cosa en el reel del empleo en blanco: todo sale de las palabras de la voz. C: los cortes. E: cuándo entra cada texto.
// Un texto que se ve entero menos de 1,2 s antes de su corte frena el armado: por eso algunos entran un poco antes que su palabra
import guion from "../../datos/empleo-en-blanco-voz.json";
import tiempos from "../../datos/empleo-en-blanco-40s-grave-palabras-final.json";
import type { VozEditada } from "../natalidad40/tiempos";
import { enOrden, tiemposDeVoz } from "../otros-datos/voz";
import { duracionCierreSitio, momentosCierreSitio } from "../pbi-reels/cierre-sitio";

export const VOZ = tiempos as unknown as VozEditada;
export const ARCHIVO_VOZ = "voz/empleo-en-blanco-40s-grave-final.wav";
const { cue } = tiemposDeVoz(guion.frases, VOZ, "guiones/empleo-en-blanco-voz.md");
export const M = {
  noVolvio: cue("crisis", "no"), aTener: cue("crisis", "a"), crisis: cue("crisis", "crisis"), desempleo2002: cue("crisis", "desempleo"), como: cue("crisis", "como"),
  pero: cue("silencioso", "Pero"),
  desde: cue("nocrece", "desde"), privado: cue("nocrece", "empleo"), blanco: cue("nocrece", "en"), casi: cue("nocrece", "casi"),
  ya: cue("lleva", "Ya"), catorce: cue("lleva", "catorce"),
  desde96: cue("todo", "Desde"), hubo: cue("todo", "hubo"), crecio: cue("cayo", "creció"), cayo: cue("cayo", "cayó"), volvio: cue("crecia", "y"), hasta: cue("crecia", "hasta"),
  despues: cue("motor", "Después"), freno: cue("motor", "se"), subio: cue("despego", "subió"), bajo: cue("despego", "bajó"),
  fecha: cue("fecha", "En"), habia: cue("millones", "había"), seis: cue("millones", "6"), mismos: cue("mismos", "casi"),
  poblacion: cue("poblacion", "Pero"), donde: cue("donde", "¿Dónde"), trabaja: cue("donde", "trabaja"),
  desde12: cue("publico", "Desde"), publico: cue("publico", "público"), crecioP: cue("publico", "creció"), n29: cue("publico", "29%"),
  yEl: cue("independiente", "Y"), indep: cue("independiente", "independiente"), n46: cue("independiente", "un"), sobre: cue("independiente", "sobre"), mono: cue("independiente", "por"),
  hoy: cue("cien", "Hoy"), cien: cue("cien", "100"), n48: cue("blanco", "48"), n25: cue("negro", "25"), n27: cue("cuenta", "27"),
  desempleo: cue("desempleo", "El"), n83: cue("desempleo", "8,3%"), lejos: cue("desempleo", "lejos"),
  sigue: cue("sigue", "Pero"), enBlanco: cue("sigue", "en"), casiDonde: cue("sigue", "casi"), hace: cue("sigue", "hace"),
  que: cue("freno", "¿Qué"), queLo: cue("freno", "que"), freno2: cue("freno", "frenó"),
};
enOrden(Object.values(M));
export const FIN = momentosCierreSitio(cue);
export const DURACION = duracionCierreSitio(VOZ, FIN);
export const C = {
  crisis: 0, silencio: M.pero - 4, portada: M.desde - 3, lleva: M.ya - 4, todo: M.desde96 - 4, freno: M.despues - 4, mismos: M.fecha - 4, poblacion: M.poblacion - 4, donde: M.donde - 4,
  otros: M.desde12 - 4, cien: M.hoy - 4, desempleo: M.desempleo - 4, catorce: M.sigue - 3, pregunta: M.que - 4,
};
export type IdEscena = keyof typeof C;
export const ESCENAS = Object.keys(C) as IdEscena[];
export const hastaDe = (id: IdEscena) => { const s = ESCENAS[ESCENAS.indexOf(id) + 1]; return s ? C[s] : FIN.desde; };
export const LLEGA = 8; // lo que tarda un texto en quedar en su lugar
export const E = {
  silencio: { pero: C.silencio, algo: C.silencio + 2, silencioso: C.silencio + 4 },
  portada: { desde: C.portada, privado: M.privado, blanco: M.blanco, casi: M.casi, noCrece: M.casi + 2 },
  lleva: { ya: C.lleva, a2012: C.lleva + 2, catorce: M.catorce, anios: M.catorce + 2, a2026: M.catorce + 2 },
  todo: { desde: C.todo, hubo: M.hubo, crecio: M.crecio, volvio: M.volvio },
  freno: { despues: C.freno, freno: M.freno, subio: M.subio, techo: M.bajo + 9 },
  mismos: { fecha: C.mismos, habia: M.habia, millones: M.seis, a2026: M.seis + 2, mismos: M.mismos, a2012: M.mismos + 4 },
  poblacion: { pero: C.poblacion, siguio: C.poblacion + 4, creciendo: C.poblacion + 7 },
  donde: { donde: C.donde, trabaja: M.trabaja - 3, gente: M.trabaja + 8 },
  otros: { desde: C.otros, privado: C.otros + 26, crecio: M.crecioP, p29: M.n29, yEl: M.yEl, indep: M.indep, p46: M.n46, nota: M.n46 + 10, sobre: M.sobre, mono: M.mono },
  cien: { hoy: C.cien, cien: M.cien, n48: M.n48, n25: M.n25, n27: M.n27 },
  desempleo: { es: C.desempleo, p83: M.n83, lejos: M.lejos },
  catorce: { pero: C.catorce, ini: C.catorce + 4, enBlanco: M.enBlanco, casi: M.casiDonde, fin: M.casiDonde + 14, hace: M.hace },
  pregunta: { que: C.pregunta, queLo: M.queLo, freno: M.freno2, leemos: M.freno2 + 8 },
};
const cortos = Object.entries(E).flatMap(([id, textos]) => Object.entries(textos).map(([t, en]) => [`${id}.${t}`, hastaDe(id as IdEscena) - en - LLEGA] as const)).filter(([, d]) => d < 36);
if (cortos.length) throw new Error(`Se ven enteros menos de 1,2 s: ${cortos.map(([t, d]) => `${t} (${d} cuadros)`).join(", ")}`);
