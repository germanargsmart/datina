// Maqueta del video del petróleo, sin voz: la escena con momentos fijos, parecidos a los de la lectura (unas 0,4 s
// por palabra), para mirar el formato antes de grabar. El video con voz es Petroleo.tsx.
import React from "react";
import type { Marcas } from "../natalidad40/Natalidad40";
import { controlarMomentos, EscenaPetroleo, PREGUNTAS, type Momentos } from "./Escena";

const palabras = (pregunta: string, desde: number) => pregunta.split(" ").map((_, i) => desde + 7 * i);
const MAPA = 690;
const DIEZ = 1020;
const M: Momentos = {
  palabrasMundo: palabras(PREGUNTAS.mundo, 1),
  cuadros: 2,
  numero: 70,
  argentina: 200,
  anios: 300,
  vacaMuerta: 470,
  record: 560,
  corteMapa: MAPA,
  palabrasMapa: palabras(PREGUNTAS.mapa, MAPA),
  color: MAPA + 50,
  leyenda: MAPA + 70,
  rotulo: MAPA + 110,
  foco: MAPA + 190,
  corteDiez: DIEZ,
  palabrasDiez: palabras(PREGUNTAS.diez, DIEZ),
  filas: DIEZ + 70,
  puesto: DIEZ + 180,
  ahora: DIEZ + 250,
  veces: DIEZ + 300,
  demas: DIEZ + 380,
  datina: 1560,
};
controlarMomentos(M);
export const DURACION_MAQUETA_PETROLEO = 1660;
export const marcasMaquetaPetroleo: Marcas = { escenas: [0, M.anios, M.corteMapa, M.foco, M.corteDiez, M.ahora], cierre: M.datina };

// marcas: la lee la inspección por hoja de contacto
export const MaquetaPetroleo: React.FC<{ marcas?: Marcas }> = () => <EscenaPetroleo m={M} />;
