// Maqueta del video del petróleo "el viaje del barril", sin voz: la escena con momentos fijos para mirar el formato
// antes de grabar. Las dos primeras partes copian los tiempos de la voz del primer video del petróleo (el mismo texto,
// leído por Claudio Antoci el 13/12/2026), la tercera los estima a unas 0,4 s por palabra. El video con voz es
// PetroleoViaje.tsx.
import React from "react";
import type { Marcas } from "../natalidad40/Natalidad40";
import { controlarMomentos, EscenaPetroleoViaje, PREGUNTAS, type Momentos } from "./Escena";

const palabras = (pregunta: string, desde: number) => pregunta.split(" ").map((_, i) => desde + 8 * i);
const NEUQUEN = 841;
const BARCO = 1148;
const M: Momentos = {
  palabrasMundo: [0, 6, 9, 30, 34, 43],
  numero: 126,
  argentina: 182,
  anios: 259,
  crecio: 345,
  cifra0: 381,
  cifra1: 476,
  vacaMuerta: 593,
  record: 713,
  corteNeuquen: NEUQUEN,
  palabrasNeuquen: palabras(PREGUNTAS.neuquen, NEUQUEN),
  diez: 911,
  siete: 939,
  neuquen: 990,
  foco: 1016,
  puesto: 1093,
  corteBarco: BARCO,
  palabrasBarco: palabras(PREGUNTAS.barco, BARCO),
  exporta: 1250,
  cifra: 1330,
  veces: 1420,
  comprador: 1525,
  barco: 1570,
  chile: 1665,
  datina: 1745,
};
controlarMomentos(M);
export const DURACION_MAQUETA_PETROLEO_VIAJE = 1850;
export const marcasMaquetaPetroleoViaje: Marcas = { escenas: [0, M.numero, M.anios, M.corteNeuquen, M.foco, M.corteBarco, M.barco], cierre: M.datina };

// marcas: la lee la inspección por hoja de contacto
export const MaquetaPetroleoViaje: React.FC<{ marcas?: Marcas }> = () => <EscenaPetroleoViaje m={M} />;
