// Los cuadros fijos en el orden de la voz. N: la ruta de noche completa. M: los de la mezcla que cambian, con el número del que reemplazan
import React from "react";
import { CierreSitio } from "../pbi-reels/cierre-sitio";
import * as L from "./luces";
import * as M from "./mezcla";

export const DURA_CIERRE = 120;
const Cierre: React.FC = () => <CierreSitio momentos={{ desde: 0, encontralos: 30, sitio: 50 }} />;
export const NOCHE: Record<string, React.FC> = {
  N01Crisis: L.Crisis, N02aSilencio: L.Silencio, N02Portada: L.Portada, N03Lleva: L.Lleva, N04Todo: L.Todo, N05Freno: L.Freno, N06Mismos: L.Mismos, N07Poblacion: L.Poblacion,
  N08Donde: L.Donde, N09Otros: L.Otros, N10Cien: L.Cien, N11Desempleo: L.Desempleo, N12Catorce: L.Catorce, N13Pregunta: L.Pregunta, N14Cierre: Cierre,
};
export const MEZCLA: Record<string, React.FC> = { M06Mismos: M.MismosGente, M07Poblacion: M.PoblacionGente, M08Donde: M.DondeGente, M10Cien: M.CienGente, M11Desempleo: M.DesempleoGente };
