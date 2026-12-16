// Las pensiones por invalidez con el formato del petróleo "viaje" (pedido del autor del 13 de diciembre de 2026: "hacé
// el de pensiones con el mismo formato, me gusta"), con el guion y la voz nuevos del 14 de diciembre de 2026
// (guiones/pensiones-mil-voz.md): cada momento de Escena.tsx atado a la palabra que lo dice. Si los datos cambian y el
// texto con ellos, el video no arma hasta que se vuelva a leer.
import React from "react";
import { AbsoluteFill } from "remotion";
import datos from "../../datos/pensiones-invalidez.json";
import guion from "../../datos/pensiones-mil-voz.json";
import vozClaudio from "../../datos/pensiones-mil-40s-claudio-palabras-editadas.json";
import type { IdMusica } from "../../estilo/musicas";
import { ConLetra, type Letra } from "../otros-datos/letra";
import { n0, n1, pct } from "../../estilo/textos";
import type { VozEditada } from "../natalidad40/tiempos";
import type { Marcas } from "../natalidad40/Natalidad40";
import { duracionConCierre, type Efecto, enOrden, SonidoVox, tecleo, tiemposDeVoz } from "../otros-datos/voz";
import { INI, MAX } from "../pensiones-invalidez/Escena";
import {
  BAJA,
  CADA_PAIS,
  controlarMomentos,
  CORDOBA,
  EscenaPensionesMil,
  FICHA,
  JUNTAS,
  MENOR,
  PAISES,
  PREGUNTAS,
  PRIMERA,
  SANTIAGO,
  SEGUNDA,
  VECES_HABITANTES,
  VECES_SERIE,
  VELOCIDAD_CIERRE,
  type Momentos,
} from "./Escena";

const VOZ = {
  archivo: "voz/pensiones-mil-40s-claudio-editada.wav",
  palabras: vozClaudio as VozEditada,
};

// La voz tiene que haber leído lo que dicen los datos de hoy
const ultimo = datos.serie[datos.serie.length - 1];
if (
  guion.preguntas.serie !== PREGUNTAS.serie ||
  guion.preguntas.mapa !== PREGUNTAS.mapa ||
  guion.preguntas.mundo !== PREGUNTAS.mundo ||
  guion.provAnio !== datos.provAnio ||
  guion.provMes !== datos.provMes ||
  guion.ini !== INI.anio ||
  guion.max !== MAX.anio ||
  guion.multiplico !== VECES_SERIE ||
  guion.ultimo.anio !== ultimo.anio ||
  guion.ultimo.mes !== ultimo.mes ||
  guion.baja !== BAJA.codigo ||
  guion.provincias.primera !== PRIMERA.codigo ||
  guion.provincias.segunda !== SEGUNDA.codigo ||
  guion.provincias.cordoba !== CORDOBA.codigo ||
  guion.provincias.santiago !== SANTIAGO.codigo ||
  guion.provincias.juntas.join(",") !== JUNTAS.map((p) => p.codigo).join(",") ||
  guion.provincias.menor !== MENOR.codigo ||
  guion.cadaPais !== CADA_PAIS ||
  guion.paises.map((p) => `${p.id}:${p.cada}`).join(",") !== PAISES.map((p) => `${p.id}:${p.cada}`).join(",")
) {
  throw new Error("La voz leyó otro texto que el que dan los datos: node scripts/guion-voz-pensiones-mil.mjs y volver a leer la voz");
}
const { cue, enPregunta } = tiemposDeVoz(guion.frases, VOZ.palabras, "guiones/pensiones-mil-voz.md");
const primera = (s: string) => s.split(" ")[0];

const palabrasSerie = enPregunta("serie.pregunta", PREGUNTAS.serie);
const palabrasMapa = enPregunta("mapa.pregunta", PREGUNTAS.mapa);
const palabrasMundo = enPregunta("mundo.pregunta", PREGUNTAS.mundo);
// la hoja sube un poco antes de "En 2001" y las columnas, del primer año al más alto, terminan con "1,2 millones"
const hoja = cue("serie.crecieron", "En") - 12;
const columnas = hoja + 12;
const maximo = cue("serie.crecieron", n1(MAX.pensiones / 1e6));
const M: Momentos = {
  palabrasSerie,
  hoja,
  columnas,
  escalon: Math.floor((maximo - 28 - columnas) / (datos.serie.indexOf(MAX) || 1)),
  ini: cue("serie.crecieron", String(Math.round(INI.pensiones / 1000))),
  maximo,
  veces: cue("serie.crecieron", String(VECES_SERIE)),
  bajaron: cue("serie.crecieron", "bajaron"),
  ficha: cue("serie.que", "pensiones"),
  renglones: FICHA.renglones.map((r) => cue("serie.que", r.palabra)),
  corteMapa: palabrasMapa[0],
  palabrasMapa,
  primera: cue("mapa.primera", primera(PRIMERA.nombre)),
  primeraCifra: cue("mapa.primera", n0(Math.round(PRIMERA.pensiones / 1000))),
  deCada: cue("mapa.primera", "cuatro"),
  segunda: cue("mapa.segunda", SEGUNDA.nombre),
  segundaCifra: cue("mapa.segunda", n0(Math.round(SEGUNDA.pensiones / 1000))),
  cordoba: cue("mapa.segunda", CORDOBA.nombre),
  habitantes: cue("mapa.segunda", n0(VECES_HABITANTES)),
  santiago: cue("mapa.santiago", primera(SANTIAGO.nombre)),
  santiagoCifra: cue("mapa.santiago", n0(Math.round(SANTIAGO.pensiones / 1000))),
  santaFe: cue("mapa.santiago", primera(JUNTAS[0].nombre)),
  caba: cue("mapa.santiago", JUNTAS[1].nombre),
  // la fila de la que menos tiene entra entera con "menos": así se ve 1,2 s antes del corte
  menor: cue("mapa.menor", "menos"),
  corteMundo: palabrasMundo[0],
  palabrasMundo,
  paises: [
    { nombre: cue("mundo.argentina", "Argentina"), cifra: cue("mundo.argentina", n0(CADA_PAIS)) },
    ...PAISES.map((p) => ({
      // "En Uruguay," y "En Gran Bretaña,": el nombre. "Y en 1922,": el año
      nombre: cue(`mundo.${p.id}`, p.id === "guerra" ? "1922" : primera(p.nombre)),
      cifra: cue(`mundo.${p.id}`, n0(p.cada)),
    })),
  ],
  limiteMundo: cue("mundo.limite", "Cada"),
  corteCierre: cue("cierre.bajaron", "Entre"),
  todas: cue("cierre.bajaron", "todas"),
  baja: cue("cierre.bajaron", primera(BAJA.nombre)),
  bajaCifra: cue("cierre.bajaron", pct(-BAJA.cambio)),
  limite: cue("cierre.personas", "Estas"),
  datina: cue("cierre.cierre", "Datina"),
};
enOrden([
  ...M.palabrasSerie,
  M.ini,
  M.maximo,
  M.veces,
  M.bajaron,
  M.ficha,
  ...M.renglones,
  ...M.palabrasMapa,
  M.primera,
  M.primeraCifra,
  M.deCada,
  M.segunda,
  M.segundaCifra,
  M.cordoba,
  M.habitantes,
  M.santiago,
  M.santiagoCifra,
  M.santaFe,
  M.caba,
  M.menor,
  ...M.palabrasMundo,
  ...M.paises.flatMap((p) => [p.nombre, p.cifra]),
  M.limiteMundo,
  M.corteCierre,
  M.todas,
  M.baja,
  M.bajaCifra,
  M.limite,
  M.datina,
]);
controlarMomentos(M);

export const DURACION_PENSIONES_MIL = duracionConCierre(VOZ.palabras, M.datina, VELOCIDAD_CIERRE);
// Para la hoja de contacto: el satélite, las columnas, la ficha, las provincias, los países, 1922 y el cierre
export const marcasPensionesMil: Marcas = {
  escenas: [0, M.maximo, M.ficha, M.corteMapa, M.menor, M.corteMundo, M.paises[M.paises.length - 1].nombre, M.corteCierre, M.limite],
  cierre: M.datina,
};

// La marimba de NatalidadCompleto suena con cada cifra grande, cuando empieza a subir. En las filas de países, que
// van rápido, solo el tic (el autor: el golpe en cada caja, no en las series rápidas)
const marimba = (desde: number): Efecto => ({ archivo: "caja-dato", desde, volumen: 0.35 });
const tic = (desde: number, volumen = 0.3): Efecto => ({ archivo: "tick-dato", desde, volumen });
const EFECTOS: Efecto[] = [
  ...tecleo(M.palabrasSerie),
  ...tecleo(M.palabrasMapa),
  ...tecleo(M.palabrasMundo),
  // 1. el satélite se aleja, la hoja, las cifras, la flecha y la ficha que se escribe
  { archivo: "whoosh-camara", desde: 0, volumen: 0.25 },
  { archivo: "papel", desde: M.hoja, volumen: 0.3 },
  marimba(M.ini),
  marimba(M.maximo),
  { archivo: "lapiz", desde: M.veces, volumen: 0.2 },
  tic(M.veces + 14, 0.35),
  { archivo: "papel", desde: M.ficha, volumen: 0.3 },
  ...M.renglones.map((t) => tic(t, 0.25)),
  // 2. las provincias: la primera con la marimba, las demás con el tic
  { archivo: "papel", desde: M.corteMapa, volumen: 0.3 },
  marimba(M.primeraCifra),
  tic(M.deCada),
  tic(M.segundaCifra),
  tic(M.cordoba + 6),
  tic(M.santiagoCifra),
  tic(M.caba + 6),
  tic(M.menor + 6),
  // 3. los países, uno por uno
  { archivo: "papel", desde: M.corteMundo, volumen: 0.3 },
  ...M.paises.map((p) => tic(p.cifra)),
  { archivo: "papel", desde: M.limiteMundo, volumen: 0.25 },
  // 4. el cierre
  { archivo: "papel", desde: M.corteCierre, volumen: 0.3 },
  marimba(M.bajaCifra),
  { archivo: "papel", desde: M.limite, volumen: 0.25 },
];

// marcas: la lee la inspección por hoja de contacto, el video no la usa
// letra: el tamaño de los textos chicos (src/videos/otros-datos/letra.tsx). El autor eligió B el 14/12/2026
export const PensionesMil: React.FC<{ musica?: IdMusica | null; marcas?: Marcas; letra?: Letra }> = ({ musica = null, letra = "b" }) => (
  <AbsoluteFill>
    <ConLetra letra={letra}>
      <EscenaPensionesMil m={M} />
    </ConLetra>
    <SonidoVox archivo={VOZ.archivo} voz={VOZ.palabras} musica={musica} efectos={EFECTOS} />
  </AbsoluteFill>
);
