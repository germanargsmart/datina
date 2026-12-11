// Los momentos del video salen de la voz: cada escena entra con una palabra de la grabación editada
// (src/datos/<nombre>-palabras-editadas.json, que escribe scripts/editar-voz.mjs). Puede haber más de una voz
// (la del autor y una sintética rioplatense, para compararlas): cada una con sus tiempos.
import datos from "../../datos/natalidad.json";

export const FPS = 30;

export type VozEditada = { duracionMs: number; palabras: { texto: string; inicioMs: number; finMs: number }[] };

// La grabación dice las cifras de 2014 y 2024: si los datos cambian, la voz quedó vieja y el video no se arma.
const GRABADO = { anioPico: 2014, anioUlt: 2024, adoAnioPico: 2013 };
if (datos.anioPico !== GRABADO.anioPico || datos.anioUlt !== GRABADO.anioUlt || datos.adoAnioPico !== GRABADO.adoAnioPico) {
  throw new Error(
    `La voz grabada habla de ${GRABADO.anioPico} a ${GRABADO.anioUlt} y los datos son de ${datos.anioPico} a ${datos.anioUlt}: hay que volver a grabar (guiones/natalidad-40s-voz.md)`,
  );
}

// "¿Cuántos" → "cuántos", "413.000." → "413.000", "Fuego," → "fuego"
const normal = (s: string) =>
  s
    .normalize("NFC")
    .toLowerCase()
    .replace(/^[¿¡"]+|[.,;:?!"]+$/g, "");

export type Cue = (texto: string | string[], opciones?: { vez?: number; antes?: number }) => number;

// Cuadro en que empieza una palabra: la `vez`-ésima aparición de `texto`, o la palabra que está `antes` lugares
// antes que ella (o después, con `antes` negativo). Sirve para las palabras que Whisper entiende mal en una voz
// sintética ("Latina" por "Datina", "OCEE" por "OCDE"): se busca una vecina que entiende bien. `texto` puede ser una lista de formas posibles ("Eso" o "Es"): vale la primera que aparezca.
// Si ninguna está, el video no se arma.
export const hacerCue = (voz: VozEditada, nombre: string): Cue => {
  const palabras = voz.palabras.map((p) => ({ ...p, n: normal(p.texto) }));
  return (texto, { vez = 1, antes = 0 } = {}) => {
    const formas = Array.isArray(texto) ? texto : [texto];
    for (const forma of formas) {
      const lugares = palabras.map((p, i) => (p.n === normal(forma) ? i : -1)).filter((i) => i >= 0);
      if (lugares.length < vez) continue;
      const i = lugares[vez - 1] - antes; // `antes` negativo: tantas palabras después
      if (i < 0 || i >= palabras.length) throw new Error(`No hay palabra ${antes} lugares antes de "${forma}" en la voz ${nombre}`);
      return Math.round((palabras[i].inicioMs / 1000) * FPS);
    }
    throw new Error(`Ninguna de las formas ${JSON.stringify(formas)} aparece ${vez} veces en la voz ${nombre}`);
  };
};

export const duracionVoz = (voz: VozEditada) => Math.ceil((voz.duracionMs / 1000) * FPS);
