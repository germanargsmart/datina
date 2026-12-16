// La cámara que viaja por la ruta de una escena a la otra: durante la escena avanza apenas, y en el corte viaja hasta la siguiente
import { Easing, interpolate } from "remotion";
import { tope } from "../comercio-afiches/materiales";
import type { Camara } from "./luces";

const DERIVA = 24, VIAJE = 15;
export const SALE = 5;
export const viaje = <I extends string>(escenas: I[], C: Record<I, number>, hastaDe: (id: I) => number, CAMARA: Record<I, Camara>) => {
  const enEscena = (id: I, f: number): Camara => ({ ...CAMARA[id], x: CAMARA[id].x - DERIVA * (1 - interpolate(f, [C[id], hastaDe(id)], [0, 1], tope)) });
  const camaraEn = (f: number): Camara => {
    const i = escenas.findIndex((id) => f < hastaDe(id) - SALE), k = i < 0 ? escenas.length - 1 : i, id = escenas[k], aca = enEscena(id, f);
    if (k === 0) return aca;
    const q = interpolate(f, [C[id] - SALE, C[id] - SALE + VIAJE], [0, 1], { ...tope, easing: Easing.inOut(Easing.cubic) }), antes = enEscena(escenas[k - 1], f);
    return Object.fromEntries(Object.entries(aca).map(([p, v]) => [p, antes[p as keyof Camara] + (v - antes[p as keyof Camara]) * q])) as Camara;
  };
  const viajes = escenas.slice(1).filter((id, i) => { const a = CAMARA[escenas[i]], b = CAMARA[id]; return a.x !== b.x || a.ruta !== b.ruta || a.alto !== b.alto; });
  return { camaraEn, viajes };
};
