// Las pensiones por invalidez con una sola pregunta, fija arriba todo el video (pedido del autor del 14 de diciembre de
// 2026), con el guion y la voz de guiones/pensiones-preguntas-voz.md: cada momento de Escena.tsx atado a la palabra que
// lo dice. PensionesMil queda como está. Si los datos cambian y el texto con ellos, el video no arma hasta que se vuelva
// a leer.
import React from "react";
import { AbsoluteFill } from "remotion";
import datos from "../../datos/pensiones-invalidez.json";
import guion from "../../datos/pensiones-preguntas-voz.json";
import vozClaudio from "../../datos/pensiones-preguntas-40s-claudio-palabras-editadas.json";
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
  EscenaPensionesPreguntas,
  FICHA,
  JUNTAS,
  MAS_QUE,
  MENOR,
  MENOS_QUE,
  N_RESPUESTAS,
  PAISES,
  PREGUNTA,
  PRIMERA,
  SANTIAGO,
  SEGUNDA,
  VECES_HABITANTES,
  VECES_SERIE,
  VELOCIDAD_CIERRE,
  type Momentos,
  type TextosCierre,
} from "./Escena";

const VOZ = {
  archivo: "voz/pensiones-preguntas-40s-claudio-editada.wav",
  palabras: vozClaudio as VozEditada,
};

// La voz tiene que haber leído lo que dicen los datos de hoy
const ultimo = datos.serie[datos.serie.length - 1];
if (
  guion.pregunta !== PREGUNTA ||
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
  guion.paises.map((p) => `${p.id}:${p.cada}`).join(",") !== PAISES.map((p) => `${p.id}:${p.cada}`).join(",") ||
  guion.masQue.join(",") !== MAS_QUE.map((p) => p.id).join(",") ||
  guion.menosQue.join(",") !== MENOS_QUE.map((p) => p.id).join(",")
) {
  throw new Error(
    "La voz leyó otro texto que el que dan los datos: node scripts/guion-voz-pensiones-preguntas.mjs y volver a leer la voz",
  );
}
const { cue, enPregunta } = tiemposDeVoz(guion.frases, VOZ.palabras, "guiones/pensiones-preguntas-voz.md");
const primera = (s: string) => s.split(" ")[0];
const fraseDe = (id: string) => {
  const frase = guion.frases.find((x) => `${x.parte}.${x.id}` === id);
  if (!frase) throw new Error(`No está la frase ${id} en el guion`);
  return frase.texto;
};
// Lo que no cuentan estas cifras y lo de los comentarios, como los dice la voz (la pregunta y el pedido, cada uno en su
// renglón)
const TEXTOS: TextosCierre = {
  limite: fraseDe("cierre.personas"),
  comentarios: fraseDe("cierre.comentarios").replace(/\.$/, "").split(/(?<=\?) /),
};
if (TEXTOS.comentarios.length !== 2) throw new Error("La frase de los comentarios no es una pregunta y un pedido");

const palabras = enPregunta("serie.pregunta", PREGUNTA);
// la hoja sube un poco antes de "En 2001" y las columnas, del primer año al más alto, terminan con "1,2 millones"
const hoja = cue("serie.crecieron", "En") - 12;
const columnas = hoja + 12;
const maximo = cue("serie.crecieron", n1(MAX.pensiones / 1e6));
const bajaCifra = cue("mapa.bajaron", pct(-BAJA.cambio));
// Entonces: la hoja sube con "Entonces" y tapa en 14 cuadros. Cada respuesta, con las palabras que la dicen
const corteRepaso = cue("cierre.repaso", "Entonces");
const M: Momentos = {
  palabras,
  hoja,
  columnas,
  escalon: Math.floor((maximo - 28 - columnas) / (datos.serie.indexOf(MAX) || 1)),
  ini: cue("serie.crecieron", String(Math.round(INI.pensiones / 1000))),
  maximo,
  veces: cue("serie.crecieron", String(VECES_SERIE)),
  bajaron: cue("serie.crecieron", "bajaron"),
  ficha: cue("serie.que", "pensiones"),
  renglones: FICHA.renglones.map((r) => cue("serie.que", r.palabra)),
  corteMapa: cue("mapa.primera", "En"),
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
  corteBajaron: cue("mapa.bajaron", "Entre"),
  todas: cue("mapa.bajaron", "todas"),
  baja: cue("mapa.bajaron", primera(BAJA.nombre)),
  bajaCifra,
  // Con esta voz "Contadas" llega menos de 1,2 s después de "4%": el corte espera a que se vea entero (el número, y su
  // nota 6 cuadros después) y la voz de la parte nueva empieza un poco antes, sobre el mapa
  corteMundo: Math.max(cue("mundo.argentina", "Contadas"), bajaCifra + 16 + 36),
  paises: [
    { nombre: cue("mundo.argentina", "Argentina"), cifra: cue("mundo.argentina", n0(CADA_PAIS)) },
    ...PAISES.map((p) => ({
      // "En Uruguay," y "En Gran Bretaña,": el nombre. "Y en 1922,": el año
      nombre: cue(`mundo.${p.id}`, p.id === "guerra" ? "1922" : primera(p.nombre)),
      cifra: cue(`mundo.${p.id}`, n0(p.cada)),
    })),
  ],
  limiteMundo: cue("mundo.limite", "Cada"),
  corteRepaso,
  repaso: [
    // "en 2024 eran 16 veces las de 2001"
    {
      nombre: cue("cierre.repaso", "en"),
      cifra: cue("cierre.repaso", String(VECES_SERIE)),
      nota: cue("cierre.repaso", String(INI.anio)),
    },
    // "y desde entonces bajan"
    {
      nombre: cue("cierre.repaso", "desde"),
      cifra: cue("cierre.repaso", "bajan"),
      nota: cue("cierre.repaso", "bajan") + 6,
    },
    // "Hoy hay una cada 41 habitantes: en proporción, más que en..."
    {
      nombre: cue("cierre.repaso", "Hoy"),
      cifra: cue("cierre.repaso", n0(CADA_PAIS)),
      nota: cue("cierre.repaso", "proporción"),
    },
  ],
  limite: cue("cierre.personas", "Estas"),
  comentarios: cue("cierre.comentarios", "¿Qué"),
  datina: cue("cierre.datina", "Datina"),
};
if (M.repaso.length !== N_RESPUESTAS) throw new Error("Cada respuesta de Entonces necesita su momento en la voz");
enOrden([
  ...M.palabras,
  M.ini,
  M.maximo,
  M.veces,
  M.bajaron,
  M.ficha,
  ...M.renglones,
  M.corteMapa,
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
  M.corteBajaron,
  M.todas,
  M.baja,
  M.bajaCifra,
  ...M.paises.flatMap((p) => [p.nombre, p.cifra]),
  M.limiteMundo,
  M.corteRepaso,
  ...M.repaso.flatMap((r) => [r.nombre, r.cifra, r.nota]),
  M.limite,
  M.comentarios,
  M.datina,
]);
controlarMomentos(M);

export const DURACION_PENSIONES_PREGUNTAS = duracionConCierre(VOZ.palabras, M.datina, VELOCIDAD_CIERRE);
// Para la hoja de contacto: el satélite, las columnas, la ficha, las provincias, las que bajaron, los países, 1922,
// Entonces y los comentarios
export const marcasPensionesPreguntas: Marcas = {
  escenas: [
    0,
    M.maximo,
    M.ficha,
    M.corteMapa,
    M.menor,
    M.corteBajaron,
    M.corteMundo,
    M.paises[M.paises.length - 1].nombre,
    M.corteRepaso,
    M.comentarios,
  ],
  cierre: M.datina,
};

// La marimba de NatalidadCompleto suena con cada cifra grande, cuando empieza a subir. En las filas de países, que
// van rápido, solo el tic (el autor: el golpe en cada caja, no en las series rápidas)
const marimba = (desde: number): Efecto => ({ archivo: "caja-dato", desde, volumen: 0.35 });
const tic = (desde: number, volumen = 0.3): Efecto => ({ archivo: "tick-dato", desde, volumen });
const EFECTOS: Efecto[] = [
  ...tecleo(M.palabras),
  // 1. el satélite se aleja, la hoja, las cifras, la flecha y la ficha que se escribe
  { archivo: "whoosh-camara", desde: 0, volumen: 0.25 },
  { archivo: "papel", desde: M.hoja, volumen: 0.3 },
  marimba(M.ini),
  marimba(M.maximo),
  { archivo: "lapiz", desde: M.veces, volumen: 0.2 },
  tic(M.veces + 14, 0.35),
  { archivo: "papel", desde: M.ficha, volumen: 0.3 },
  ...M.renglones.map((t) => tic(t, 0.25)),
  // 2. las provincias: la primera con la marimba, las demás con el tic. Después, la que más bajó
  { archivo: "papel", desde: M.corteMapa, volumen: 0.3 },
  marimba(M.primeraCifra),
  tic(M.deCada),
  tic(M.segundaCifra),
  tic(M.cordoba + 6),
  tic(M.santiagoCifra),
  tic(M.caba + 6),
  tic(M.menor + 6),
  { archivo: "papel", desde: M.corteBajaron, volumen: 0.3 },
  marimba(M.bajaCifra),
  // 3. los países, uno por uno
  { archivo: "papel", desde: M.corteMundo, volumen: 0.3 },
  ...M.paises.map((p) => tic(p.cifra)),
  { archivo: "papel", desde: M.limiteMundo, volumen: 0.25 },
  // 4. Entonces: la hoja, las tres respuestas y los comentarios
  { archivo: "papel", desde: M.corteRepaso, volumen: 0.3 },
  ...M.repaso.map((r) => marimba(r.cifra)),
  tic(M.comentarios),
];

// marcas: la lee la inspección por hoja de contacto, el video no la usa
// letra: el tamaño de los textos chicos (src/videos/otros-datos/letra.tsx). B, como PensionesMil
export const PensionesPreguntas: React.FC<{ musica?: IdMusica | null; marcas?: Marcas; letra?: Letra }> = ({
  musica = null,
  letra = "b",
}) => (
  <AbsoluteFill>
    <ConLetra letra={letra}>
      <EscenaPensionesPreguntas m={M} textos={TEXTOS} />
    </ConLetra>
    <SonidoVox archivo={VOZ.archivo} voz={VOZ.palabras} musica={musica} efectos={EFECTOS} />
  </AbsoluteFill>
);
