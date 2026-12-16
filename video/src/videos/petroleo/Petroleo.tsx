// El video del petróleo con la voz de Claudio Antoci (13 de diciembre de 2026): la escena de Escena.tsx con cada
// momento atado a la palabra que lo dice. La voz es la lectura de guiones/petroleo-voz.md (node
// scripts/guion-voz-petroleo.mjs, después voz-elevenlabs.mjs y editar-voz.mjs): si los datos cambian y el texto con
// ellos, el video no arma hasta que se vuelva a leer.
import React from "react";
import { AbsoluteFill } from "remotion";
import datos from "../../datos/petroleo.json";
import guion from "../../datos/petroleo-voz.json";
import vozClaudio from "../../datos/petroleo-40s-claudio-palabras-editadas.json";
import type { IdMusica } from "../../estilo/musicas";
import type { VozEditada } from "../natalidad40/tiempos";
import type { Marcas } from "../natalidad40/Natalidad40";
import { duracionConCierre, efectosRotulo, type Efecto, enOrden, SonidoVox, tecleo, tiemposDeVoz } from "../otros-datos/voz";
import { controlarMomentos, EscenaPetroleo, PREGUNTAS, PRIMERA, VELOCIDAD_CIERRE, type Momentos } from "./Escena";

const VOZ = { archivo: "voz/petroleo-40s-claudio-editada.wav", palabras: vozClaudio as VozEditada };

// La voz tiene que haber leído lo que dicen los datos de hoy
if (
  guion.preguntas.mundo !== PREGUNTAS.mundo ||
  guion.preguntas.mapa !== PREGUNTAS.mapa ||
  guion.preguntas.diez !== PREGUNTAS.diez ||
  guion.mes !== datos.mes ||
  guion.primera !== PRIMERA.codigo
) {
  throw new Error("La voz leyó otro texto que el que dan los datos: node scripts/guion-voz-petroleo.mjs y volver a leer la voz");
}
const { cue, enPregunta } = tiemposDeVoz(guion.frases, VOZ.palabras, "guiones/petroleo-voz.md");

const palabrasMapa = enPregunta("mapa.pregunta", PREGUNTAS.mapa);
const finMapa = palabrasMapa[palabrasMapa.length - 1];
const rotulo = cue("mapa.donde", String(guion.decimos)); // "7 de cada 10"
const M: Momentos = {
  palabrasMundo: enPregunta("mundo.pregunta", PREGUNTAS.mundo),
  numero: cue("mundo.puesto", "número"),
  // los cien cuadrados entran con la pregunta: en el cuadro 15 algo tiene que ocupar la mitad de abajo (REGLAS.md)
  cuadros: 2,
  // con "menos del 1%": el cuadrado de la Argentina tiene que quedar entero 1,2 s antes de "Pero"
  argentina: cue("mundo.puesto", "menos"),
  anios: cue("mundo.crecio", "Pero"),
  vacaMuerta: cue("mundo.vacaMuerta", "Vaca"),
  record: cue("mundo.record", String(Math.round(datos.kbd))),
  corteMapa: palabrasMapa[0],
  palabrasMapa,
  // el mapa se pinta cuando termina la pregunta, y la referencia entra 20 cuadros después
  color: finMapa + 10,
  leyenda: finMapa + 30,
  rotulo,
  // el foco espera a que el rótulo se vea entero 1,2 s
  foco: Math.max(cue("mapa.pais", "Si"), rotulo + 34 + 36),
  corteDiez: cue("diez.pregunta", "¿Qué"),
  palabrasDiez: enPregunta("diez.pregunta", PREGUNTAS.diez),
  filas: cue("diez.pregunta", "producen"),
  puesto: cue("diez.antes", "tercera"),
  ahora: cue("diez.hoy", String(Math.round(PRIMERA.kbd))),
  veces: cue("diez.hoy", guion.veces),
  // las barras de las demás crecen mientras la voz termina "lo de entonces": así quedan enteras antes del cierre
  demas: cue("diez.hoy", "entonces"),
  datina: cue("cierre.cierre", "Datina"),
};
enOrden([...M.palabrasMundo, M.numero, M.argentina, M.anios, M.vacaMuerta, M.record, ...M.palabrasMapa, M.rotulo, M.foco, ...M.palabrasDiez, M.puesto, M.ahora, M.veces, M.demas, M.datina]);
controlarMomentos(M);

export const DURACION_PETROLEO = duracionConCierre(VOZ.palabras, M.datina, VELOCIDAD_CIERRE);
// Para la hoja de contacto: el mundo, cada año, el mapa, el foco, los diez años y el cierre
export const marcasPetroleo: Marcas = { escenas: [0, M.anios, M.corteMapa, M.foco, M.corteDiez, M.ahora], cierre: M.datina };

const EFECTOS: Efecto[] = [
  ...tecleo(M.palabrasMundo),
  ...tecleo(M.palabrasMapa),
  ...tecleo(M.palabrasDiez),
  { archivo: "tick-dato", desde: M.numero, volumen: 0.35 },
  { archivo: "papel", desde: M.cuadros, volumen: 0.25 },
  { archivo: "tick-dato", desde: M.argentina + 6, volumen: 0.35 },
  { archivo: "papel", desde: M.anios, volumen: 0.3 },
  { archivo: "tick-dato", desde: M.record, volumen: 0.35 },
  { archivo: "papel", desde: M.corteMapa, volumen: 0.3 },
  { archivo: "papel", desde: M.color, volumen: 0.3 },
  ...efectosRotulo(M.rotulo),
  { archivo: "papel", desde: M.foco, volumen: 0.3 },
  { archivo: "tick-dato", desde: M.foco + 22, volumen: 0.35 },
  { archivo: "papel", desde: M.corteDiez, volumen: 0.3 },
  { archivo: "lapiz", desde: M.puesto, volumen: 0.2 },
  { archivo: "tick-dato", desde: M.veces + 16, volumen: 0.4 },
];

// marcas: la lee la inspección por hoja de contacto, el video no la usa
export const Petroleo: React.FC<{ musica?: IdMusica | null; marcas?: Marcas }> = ({ musica = null }) => (
  <AbsoluteFill>
    <EscenaPetroleo m={M} />
    <SonidoVox archivo={VOZ.archivo} voz={VOZ.palabras} musica={musica} efectos={EFECTOS} />
  </AbsoluteFill>
);
