// El video de las pensiones por invalidez con la voz de Claudio Antoci (13 de diciembre de 2026): la escena de
// Escena.tsx con cada momento atado a la palabra que lo dice. La voz es la lectura de guiones/pensiones-invalidez-voz.md
// (node scripts/guion-voz-pensiones-invalidez.mjs, después voz-elevenlabs.mjs y editar-voz.mjs): si los datos cambian
// y el texto con ellos, el video no arma hasta que se vuelva a leer.
import React from "react";
import { AbsoluteFill } from "remotion";
import datos from "../../datos/pensiones-invalidez.json";
import guion from "../../datos/pensiones-invalidez-voz.json";
import vozClaudio from "../../datos/pensiones-invalidez-40s-claudio-palabras-editadas.json";
import type { IdMusica } from "../../estilo/musicas";
import { n1, tasa } from "../../estilo/textos";
import type { VozEditada } from "../natalidad40/tiempos";
import type { Marcas } from "../natalidad40/Natalidad40";
import { duracionConCierre, efectosRotulo, type Efecto, enOrden, SonidoVox, tecleo, tiemposDeVoz } from "../otros-datos/voz";
import { controlarMomentos, CUATRO, EscenaPensiones, INI, MAX, MAYOR, MENOR, nombreDe, PREGUNTAS, VELOCIDAD_CIERRE, type Momentos } from "./Escena";

const VOZ = { archivo: "voz/pensiones-invalidez-40s-claudio-editada.wav", palabras: vozClaudio as VozEditada };

// La voz tiene que haber leído lo que dicen los datos de hoy
if (
  guion.preguntas.serie !== PREGUNTAS.serie ||
  guion.preguntas.mapa !== PREGUNTAS.mapa ||
  guion.provAnio !== datos.provAnio ||
  guion.provMes !== datos.provMes ||
  guion.mayor !== MAYOR.codigo ||
  guion.menor !== MENOR.codigo ||
  guion.cuatro.join(",") !== CUATRO.join(",") ||
  guion.ini !== INI.anio ||
  guion.max !== MAX.anio
) {
  throw new Error("La voz leyó otro texto que el que dan los datos: node scripts/guion-voz-pensiones-invalidez.mjs y volver a leer la voz");
}
const { cue, enPregunta } = tiemposDeVoz(guion.frases, VOZ.palabras, "guiones/pensiones-invalidez-voz.md");
const primera = (s: string) => s.split(" ")[0];

const palabrasMapa = enPregunta("mapa.pregunta", PREGUNTAS.mapa);
const rotulos = CUATRO.map((c) => cue("mapa.dondeMas", primera(nombreDe(c))));
const M: Momentos = {
  palabrasSerie: enPregunta("serie.pregunta", PREGUNTAS.serie),
  // las barras entran con la pregunta: en el cuadro 15 algo tiene que ocupar la mitad de abajo (REGLAS.md)
  barras: 2,
  ini: cue("serie.crecieron", String(Math.round(INI.pensiones / 1000))),
  maximo: cue("serie.crecieron", n1(MAX.pensiones / 1e6)),
  veces: cue("serie.crecieron", String(guion.multiplico)),
  bajaron: cue("serie.crecieron", "bajaron"),
  corteMapa: palabrasMapa[0],
  palabrasMapa,
  // el mapa se pinta cuando termina la pregunta, y la referencia entra 20 cuadros después
  color: palabrasMapa[palabrasMapa.length - 1] + 10,
  leyenda: palabrasMapa[palabrasMapa.length - 1] + 30,
  pais: cue("mapa.pais", tasa(datos.paisCada1000)),
  menor: cue("mapa.menor", primera(MENOR.nombre)),
  dondeMas: cue("mapa.dondeMas", "Las"),
  rotulos,
  // el foco espera a la cifra: así los cuatro rótulos se ven enteros antes de apagarse
  foco: Math.max(cue("mapa.mayor", "hay"), rotulos[rotulos.length - 1] + 34),
  cifraMayor: cue("mapa.mayor", tasa(MAYOR.valor)),
  cifraPais: cue("mapa.mayor", "país"),
  limite: cue("mapa.limite", "Estas"),
  datina: cue("cierre.cierre", "Datina"),
};
enOrden([...M.palabrasSerie, M.ini, M.maximo, M.veces, M.bajaron, ...M.palabrasMapa, M.pais, M.menor, M.dondeMas, ...M.rotulos, M.cifraMayor, M.cifraPais, M.limite, M.datina]);
controlarMomentos(M);

export const DURACION_PENSIONES_INVALIDEZ = duracionConCierre(VOZ.palabras, M.datina, VELOCIDAD_CIERRE);
// Para la hoja de contacto: las barras, el corte al mapa, los rótulos, el foco y el cierre
export const marcasPensionesInvalidez: Marcas = { escenas: [0, M.bajaron, M.corteMapa, M.dondeMas, M.foco], cierre: M.datina };

const EFECTOS: Efecto[] = [
  ...tecleo(M.palabrasSerie),
  ...tecleo(M.palabrasMapa),
  { archivo: "papel", desde: M.barras, volumen: 0.25 },
  { archivo: "tick-dato", desde: M.ini, volumen: 0.35 },
  { archivo: "tick-dato", desde: M.maximo, volumen: 0.4 },
  { archivo: "papel", desde: M.corteMapa, volumen: 0.3 },
  { archivo: "papel", desde: M.color, volumen: 0.3 },
  ...efectosRotulo(M.menor),
  ...M.rotulos.flatMap(efectosRotulo),
  { archivo: "papel", desde: M.foco, volumen: 0.3 },
  { archivo: "tick-dato", desde: M.cifraMayor, volumen: 0.4 },
  { archivo: "tick-dato", desde: M.cifraPais, volumen: 0.4 },
];

// marcas: la lee la inspección por hoja de contacto, el video no la usa
export const PensionesInvalidez: React.FC<{ musica?: IdMusica | null; marcas?: Marcas }> = ({ musica = null }) => (
  <AbsoluteFill>
    <EscenaPensiones m={M} />
    <SonidoVox archivo={VOZ.archivo} voz={VOZ.palabras} musica={musica} efectos={EFECTOS} />
  </AbsoluteFill>
);
