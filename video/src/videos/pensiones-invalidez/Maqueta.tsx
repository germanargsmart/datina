// Maqueta del video de las pensiones por invalidez, sin voz: la escena con momentos fijos, parecidos a los de la
// lectura (unas 0,4 s por palabra), para mirar el formato. El video con voz es PensionesInvalidez.tsx.
import React from "react";
import type { Marcas } from "../natalidad40/Natalidad40";
import { controlarMomentos, EscenaPensiones, PREGUNTAS, type Momentos } from "./Escena";

const palabras = (pregunta: string, desde: number) => pregunta.split(" ").map((_, i) => desde + 7 * i);
const MAPA = 560;
const M: Momentos = {
  palabrasSerie: palabras(PREGUNTAS.serie, 1),
  barras: 2,
  ini: 75,
  maximo: 170,
  veces: 215,
  bajaron: 250,
  corteMapa: MAPA,
  palabrasMapa: palabras(PREGUNTAS.mapa, MAPA),
  color: MAPA + 30,
  leyenda: MAPA + 50,
  pais: MAPA + 80,
  menor: MAPA + 170,
  dondeMas: MAPA + 260,
  rotulos: [MAPA + 310, MAPA + 335, MAPA + 360, MAPA + 400],
  foco: MAPA + 470,
  cifraMayor: MAPA + 500,
  cifraPais: MAPA + 560,
  limite: MAPA + 640,
  datina: MAPA + 780,
};
controlarMomentos(M);
export const DURACION_MAQUETA_PENSIONES = M.datina + 100;
export const marcasMaquetaPensiones: Marcas = { escenas: [0, M.bajaron, M.corteMapa, M.dondeMas, M.foco], cierre: M.datina };

// marcas: la lee la inspección por hoja de contacto
export const MaquetaPensiones: React.FC<{ marcas?: Marcas }> = () => <EscenaPensiones m={M} />;
