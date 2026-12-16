// El tercer video del petróleo, "¿Vivís en un país petrolero?", con la voz de Claudio Antoci (14 de diciembre de 2026):
// la escena de Escena.tsx con cada momento atado a la palabra que lo dice. La voz es la lectura de
// guiones/petroleo-preguntas-voz.md (node scripts/guion-voz-petroleo-preguntas.mjs, después voz-elevenlabs.mjs y
// editar-voz.mjs): si los datos cambian y el texto con ellos, el video no arma hasta que se vuelva a leer.
import React from "react";
import { AbsoluteFill } from "remotion";
import guion from "../../datos/petroleo-preguntas-voz.json";
import vozClaudio from "../../datos/petroleo-preguntas-40s-claudio-palabras-editadas.json";
import datos from "../../datos/petroleo.json";
import type { IdMusica } from "../../estilo/musicas";
import { ConLetra, type Letra } from "../otros-datos/letra";
import type { VozEditada } from "../natalidad40/tiempos";
import type { Marcas } from "../natalidad40/Natalidad40";
import { duracionConCierre, type Efecto, enOrden, SonidoVox, tecleo, tiemposDeVoz } from "../otros-datos/voz";
import {
  ANIO_FINAL,
  ANIO_INICIAL,
  cifrasDe,
  controlarMomentos,
  EscenaPetroleoPreguntas,
  focoDe,
  PCT_PETROLEO,
  PCT_SOJA,
  PREGUNTA,
  respuestasDe,
  VELOCIDAD_CIERRE,
  type Momentos,
} from "./Escena";

const VOZ = { archivo: "voz/petroleo-preguntas-40s-claudio-editada.wav", palabras: vozClaudio as VozEditada };
const { cue, enPregunta } = tiemposDeVoz(guion.frases, VOZ.palabras, "guiones/petroleo-preguntas-voz.md");

// Las cifras se buscan como las lee la voz: si cambian los datos y no se volvió a leer, el video no arma
const M: Momentos = {
  palabras: enPregunta("gancho.pregunta", PREGUNTA),
  cosas: [cue("gancho.tres", "cuánto"), cue("gancho.tres", "si"), cue("gancho.tres", "cuánto", 2)],
  numero: cue("produce.puesto", "número"),
  argentina: cue("produce.puesto", "menos"),
  anios: cue("produce.crecio", "Pero"),
  cifra0: cue("produce.crecio", String(ANIO_INICIAL)),
  cifra1: cue("produce.crecio", String(ANIO_FINAL)),
  crecio: cue("produce.crecio", `${guion.crecio}%`),
  aumento: cue("produce.crecio", "aumento"),
  vacaMuerta: cue("produce.crecio", "Vaca"),
  corteNeuquen: cue("produce.neuquen", "De"),
  neuquen: cue("produce.neuquen", "Neuquén"),
  siete: cue("produce.neuquen", String(guion.decimos)),
  corteDolares: cue("dolares.vuelta", "cuenta"),
  antes: cue("dolares.antes", String(guion.balanza.antesDesde)),
  salvo: cue("dolares.antes", String(guion.balanza.salvo[0])),
  ahora: cue("dolares.ahora", String(guion.balanza.desde)),
  saldo: cue("dolares.ahora", guion.balanza.saldo),
  corteExporta: cue("exporta.segundo", "Y"),
  petroleo: cue("exporta.segundo", "petróleo"),
  cadena: cue("exporta.cadena", "Contando"),
  pctPetroleo: cue("exporta.cadena", PCT_PETROLEO),
  pctSoja: cue("exporta.cadena", PCT_SOJA),
  corteBarco: cue("exporta.barco", "En"),
  comprador: cue("exporta.barco", "Estados"),
  barco: cue("exporta.barco", "unidos"),
  chile: cue("exporta.barco", "Otros"),
  corteRepaso: cue("cierre.repaso", "número"),
  repaso: [cue("cierre.repaso", String(datos.mundo.puesto)), cue("cierre.repaso", "vende"), cue("cierre.repaso", "segundo")],
  comentarios: cue("cierre.comentarios", "vos"),
  datina: cue("cierre.datina", "Datina"),
};
// el puesto que lee la voz tiene que ser el de los datos
cue("produce.puesto", String(datos.mundo.puesto));
enOrden([
  ...M.palabras,
  ...M.cosas,
  M.numero,
  M.argentina,
  M.anios,
  M.cifra0,
  M.cifra1,
  M.crecio,
  M.aumento,
  M.vacaMuerta,
  M.corteNeuquen,
  M.neuquen,
  M.siete,
  M.corteDolares,
  M.antes,
  M.salvo,
  M.ahora,
  M.saldo,
  M.corteExporta,
  M.petroleo,
  M.cadena,
  M.pctPetroleo,
  M.pctSoja,
  M.corteBarco,
  M.comprador,
  M.barco,
  M.chile,
  M.corteRepaso,
  ...M.repaso,
  M.comentarios,
  M.datina,
]);
controlarMomentos(M);

export const DURACION_PETROLEO_PREGUNTAS = duracionConCierre(VOZ.palabras, M.datina, VELOCIDAD_CIERRE);
// Para la hoja de contacto: el campo, las tres cosas, la hoja, cada año, Neuquén, los dólares, lo exportado, el barco y
// el cierre
export const marcasPetroleoPreguntas: Marcas = {
  escenas: [
    0,
    M.cosas[0],
    M.numero,
    M.anios,
    M.corteNeuquen,
    M.corteDolares,
    M.ahora,
    M.corteExporta,
    M.corteBarco,
    M.barco,
    M.corteRepaso,
    M.comentarios,
  ],
  cierre: M.datina,
};

// La marimba de NatalidadCompleto suena con cada cifra grande, cuando empieza a subir
const marimba = (desde: number): Efecto => ({ archivo: "caja-dato", desde, volumen: 0.35 });
const tick = (desde: number): Efecto => ({ archivo: "tick-dato", desde, volumen: 0.35 });
const papel = (desde: number): Efecto => ({ archivo: "papel", desde, volumen: 0.3 });
const lapiz = (desde: number): Efecto => ({ archivo: "lapiz", desde, volumen: 0.2 });
const whoosh = (desde: number): Efecto => ({ archivo: "whoosh-camara", desde, volumen: 0.3 });
const EFECTOS: Efecto[] = [
  ...tecleo(M.palabras),
  // las tres cosas
  ...M.cosas.map(tick),
  // 1. cuánto produce: la hoja sube, el puesto, el barril de la Argentina, la hoja tapa el paisaje, la flecha y las cifras
  papel(M.numero),
  marimba(M.numero + 10),
  tick(M.argentina + 4),
  marimba(M.argentina + 8),
  papel(M.anios),
  ...cifrasDe(M).map(tick),
  lapiz(M.crecio),
  // Neuquén: la foto con su contorno, la cámara y los siete barriles
  papel(M.corteNeuquen),
  lapiz(M.neuquen),
  whoosh(focoDe(M)),
  tick(M.siete),
  marimba(M.siete + 4),
  // 2. los dólares: las barras, el óvalo, las últimas y la cifra
  papel(M.corteDolares),
  tick(M.antes),
  lapiz(M.salvo),
  tick(M.ahora),
  marimba(M.saldo + 4),
  // 3. lo que exporta: el petróleo en celeste y sus dos partes
  papel(M.corteExporta),
  tick(M.petroleo),
  marimba(M.pctPetroleo),
  marimba(M.pctSoja),
  // el barco: quien compra, el barco que zarpa y Chile
  papel(M.corteBarco),
  marimba(M.comprador + 4),
  whoosh(M.barco),
  marimba(M.chile + 4),
  // el cierre: la hoja, las tres respuestas y los comentarios
  papel(M.corteRepaso),
  ...respuestasDe(M).map((t) => marimba(t + 4)),
  tick(M.comentarios),
];

// marcas: la lee la inspección por hoja de contacto, el video no la usa
// letra: el tamaño de los textos chicos (src/videos/otros-datos/letra.tsx). El autor eligió B el 14/12/2026
export const PetroleoPreguntas: React.FC<{ musica?: IdMusica | null; marcas?: Marcas; letra?: Letra }> = ({
  musica = null,
  letra = "b",
}) => (
  <AbsoluteFill>
    <ConLetra letra={letra}>
      <EscenaPetroleoPreguntas m={M} />
    </ConLetra>
    <SonidoVox archivo={VOZ.archivo} voz={VOZ.palabras} musica={musica} efectos={EFECTOS} />
  </AbsoluteFill>
);
