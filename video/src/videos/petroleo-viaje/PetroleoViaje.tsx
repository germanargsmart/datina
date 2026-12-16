// El segundo video del petróleo, "el viaje del barril", con la voz de Claudio Antoci (13 de diciembre de 2026): la
// escena de Escena.tsx con cada momento atado a la palabra que lo dice. La voz es la lectura de
// guiones/petroleo-viaje-voz.md (node scripts/guion-voz-petroleo-viaje.mjs, después voz-elevenlabs.mjs y editar-voz.mjs):
// si los datos cambian y el texto con ellos, el video no arma hasta que se vuelva a leer.
import React from "react";
import { AbsoluteFill } from "remotion";
import datos from "../../datos/petroleo.json";
import guion from "../../datos/petroleo-viaje-voz.json";
import vozClaudio from "../../datos/petroleo-viaje-40s-claudio-palabras-editadas.json";
import type { IdMusica } from "../../estilo/musicas";
import { ConLetra, type Letra } from "../otros-datos/letra";
import type { VozEditada } from "../natalidad40/tiempos";
import type { Marcas } from "../natalidad40/Natalidad40";
import { duracionConCierre, type Efecto, enOrden, SonidoVox, tecleo, tiemposDeVoz } from "../otros-datos/voz";
import {
  ANIO_BASE,
  ANIO_EXPORTADO,
  CIFRA_EXPORTADA,
  COLUMNAS_LLENAS,
  controlarMomentos,
  DURACION_LAPIZ,
  EscenaPetroleoViaje,
  PREGUNTAS,
  VECES_EXPORTADO,
  VELOCIDAD_CIERRE,
  type Momentos,
} from "./Escena";

const VOZ = { archivo: "voz/petroleo-viaje-40s-claudio-editada.wav", palabras: vozClaudio as VozEditada };

// La voz tiene que haber leído lo que dicen los datos de hoy
if (
  guion.preguntas.mundo !== PREGUNTAS.mundo ||
  guion.preguntas.neuquen !== PREGUNTAS.neuquen ||
  guion.preguntas.barco !== PREGUNTAS.barco ||
  guion.mes !== datos.mes ||
  guion.exportado.anio !== ANIO_EXPORTADO ||
  guion.exportado.base !== ANIO_BASE ||
  guion.exportado.veces !== VECES_EXPORTADO
) {
  throw new Error("La voz leyó otro texto que el que dan los datos: node scripts/guion-voz-petroleo-viaje.mjs y volver a leer la voz");
}
const { cue, enPregunta } = tiemposDeVoz(guion.frases, VOZ.palabras, "guiones/petroleo-viaje-voz.md");

const anios = cue("mundo.crecio", "Pero");
const M: Momentos = {
  palabrasMundo: enPregunta("mundo.pregunta", PREGUNTAS.mundo),
  numero: cue("mundo.puesto", "número"),
  argentina: cue("mundo.puesto", "menos"),
  anios,
  // la flecha espera a que las columnas estén llenas
  crecio: Math.max(cue("mundo.crecio", `${guion.crecio}%:`), anios + COLUMNAS_LLENAS),
  cifra0: cue("mundo.crecio", String(Math.round(datos.evolucion[0].total))),
  cifra1: cue("mundo.crecio", String(Math.round(datos.evolucion.at(-1)!.total))),
  vacaMuerta: cue("mundo.vacaMuerta", "Vaca"),
  record: cue("mundo.record", String(Math.round(datos.kbd))),
  corteNeuquen: cue("neuquen.pregunta", "¿De"),
  palabrasNeuquen: enPregunta("neuquen.pregunta", PREGUNTAS.neuquen),
  diez: cue("neuquen.donde", "10"),
  siete: cue("neuquen.donde", String(guion.decimos)),
  neuquen: cue("neuquen.donde", "Neuquén"),
  foco: cue("neuquen.pais", "Si"),
  puesto: cue("neuquen.pais", "puesto"),
  corteBarco: cue("barco.pregunta", "¿Quién"),
  palabrasBarco: enPregunta("barco.pregunta", PREGUNTAS.barco),
  exporta: cue("barco.cuanto", "exportó"),
  cifra: cue("barco.cuanto", CIFRA_EXPORTADA),
  veces: cue("barco.cuanto", VECES_EXPORTADO),
  comprador: cue("barco.comprador", "Estados"),
  barco: cue("barco.comprador", "adonde"),
  chile: cue("barco.segundo", "Chile,"),
  datina: cue("cierre.cierre", "Datina"),
};
enOrden([...M.palabrasMundo, M.numero, M.argentina, M.anios, M.crecio, M.cifra0, M.cifra1, M.vacaMuerta, M.record, ...M.palabrasNeuquen, M.diez, M.siete, M.neuquen, M.foco, M.puesto, ...M.palabrasBarco, M.exporta, M.cifra, M.veces, M.comprador, M.barco, M.chile, M.datina]);
controlarMomentos(M);

export const DURACION_PETROLEO_VIAJE = duracionConCierre(VOZ.palabras, M.datina, VELOCIDAD_CIERRE);
// Para la hoja de contacto: el campo, la hoja, cada año, Neuquén, la cámara, el barco y su viaje
export const marcasPetroleoViaje: Marcas = { escenas: [0, M.numero, M.anios, M.corteNeuquen, M.foco, M.corteBarco, M.barco], cierre: M.datina };

// La marimba de NatalidadCompleto suena con cada cifra grande, cuando empieza a subir
const marimba = (desde: number): Efecto => ({ archivo: "caja-dato", desde, volumen: 0.35 });
const EFECTOS: Efecto[] = [
  ...tecleo(M.palabrasMundo),
  ...tecleo(M.palabrasNeuquen),
  ...tecleo(M.palabrasBarco),
  // 1. el campo: la hoja sube, el puesto, el barril de la Argentina, la hoja tapa el paisaje, la flecha, las cifras y el mes más alto
  { archivo: "papel", desde: M.numero, volumen: 0.3 },
  marimba(M.numero + 10),
  { archivo: "tick-dato", desde: M.argentina + 4, volumen: 0.35 },
  marimba(M.argentina + 8),
  { archivo: "papel", desde: M.anios, volumen: 0.3 },
  { archivo: "lapiz", desde: M.crecio, volumen: 0.2 },
  { archivo: "tick-dato", desde: M.cifra0, volumen: 0.35 },
  { archivo: "tick-dato", desde: M.cifra1, volumen: 0.35 },
  { archivo: "lapiz", desde: M.record, volumen: 0.2 },
  { archivo: "tick-dato", desde: M.record + DURACION_LAPIZ, volumen: 0.35 },
  // 2. Neuquén: los barriles se llenan, la foto con su contorno, la cámara y el puesto
  { archivo: "papel", desde: M.corteNeuquen, volumen: 0.3 },
  { archivo: "tick-dato", desde: M.siete, volumen: 0.35 },
  { archivo: "lapiz", desde: M.neuquen, volumen: 0.2 },
  marimba(M.neuquen + 4),
  { archivo: "whoosh-camara", desde: M.foco, volumen: 0.3 },
  marimba(M.foco + 14),
  { archivo: "tick-dato", desde: M.puesto, volumen: 0.35 },
  // 3. el barco: lo exportado, las veces, quien compra, el barco que zarpa y Chile
  { archivo: "papel", desde: M.corteBarco, volumen: 0.3 },
  marimba(M.cifra),
  { archivo: "tick-dato", desde: M.veces + 14, volumen: 0.35 },
  marimba(M.comprador + 4),
  { archivo: "whoosh-camara", desde: M.barco, volumen: 0.3 },
  marimba(M.chile + 4),
];

// marcas: la lee la inspección por hoja de contacto, el video no la usa
// letra: el tamaño de los textos chicos (src/videos/otros-datos/letra.tsx). El autor eligió B el 14/12/2026
export const PetroleoViaje: React.FC<{ musica?: IdMusica | null; marcas?: Marcas; letra?: Letra }> = ({ musica = null, letra = "b" }) => (
  <AbsoluteFill>
    <ConLetra letra={letra}>
      <EscenaPetroleoViaje m={M} />
    </ConLetra>
    <SonidoVox archivo={VOZ.archivo} voz={VOZ.palabras} musica={musica} efectos={EFECTOS} />
  </AbsoluteFill>
);
