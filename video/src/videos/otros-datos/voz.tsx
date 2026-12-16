// Lo que comparten los videos de "Otros datos" (pensiones por invalidez y petróleo, 13 de diciembre de 2026) con la voz
// leída: cada momento atado a una palabra de la lectura y el sonido de NatalidadCompleto (la voz, la música más baja
// mientras habla, los efectos y la frase final del Himno). Es lo mismo que NatalidadCompleto.tsx escribe adentro.
import React, { useMemo } from "react";
import { interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { DURACION_CIERRE_SOL } from "../../estilo/datina";
import { MUSICAS, type IdMusica } from "../../estilo/musicas";
import { tramosDeVoz, volumenMusica } from "../../estilo/musica-curva";
import { duracionVoz, FPS, type VozEditada } from "../natalidad40/tiempos";
import { clamp } from "../lugares/piezas";

type Frase = { parte?: string; id: string; texto: string };

// Para comparar lo escrito con lo leído: sin mayúsculas ni signos de los bordes
const normal = (s: string) =>
  s
    .normalize("NFC")
    .toLowerCase()
    .replace(/^[¿¡"]+|[.,;:?!"]+$/g, "");

// La voz tiene que ser la lectura de las frases, palabra por palabra. Devuelve `cue(frase, palabra)`: el cuadro en que
// la voz empieza a decir esa palabra dentro de esa frase ("parte.id"), y `enPregunta`: el de cada palabra de un título.
export const tiemposDeVoz = (frases: Frase[], voz: VozEditada, guion: string) => {
  const leidas = voz.palabras;
  const escritas = frases.flatMap((fr) => fr.texto.split(/\s+/));
  if (escritas.length !== leidas.length || escritas.some((p, i) => normal(p) !== normal(leidas[i].texto))) {
    throw new Error(`La voz no es la lectura de ${guion}: volver a leerla`);
  }
  const rangos = new Map<string, [number, number]>();
  frases.reduce((desde, fr) => {
    const hasta = desde + fr.texto.split(/\s+/).length;
    rangos.set(fr.parte ? `${fr.parte}.${fr.id}` : fr.id, [desde, hasta]);
    return hasta;
  }, 0);
  const cue = (frase: string, palabra: string, vez = 1) => {
    const rango = rangos.get(frase);
    if (!rango) throw new Error(`No hay frase ${frase}`);
    const lugares: number[] = [];
    for (let i = rango[0]; i < rango[1]; i++) if (normal(leidas[i].texto) === normal(palabra)) lugares.push(i);
    if (lugares.length < vez) throw new Error(`"${palabra}" no aparece ${vez} veces en la frase ${frase} de la voz`);
    return Math.round((leidas[lugares[vez - 1]].inicioMs / 1000) * FPS);
  };
  const enPregunta = (frase: string, pregunta: string) => pregunta.split(" ").map((p) => cue(frase, p));
  return { cue, enPregunta };
};

// Que los momentos vayan en el orden del texto
export const enOrden = (momentos: number[]) => {
  if (momentos.some((t, i) => i > 0 && t <= momentos[i - 1])) throw new Error("Los momentos de la voz no están en el orden del texto");
};

export const VOLUMEN_VOZ = 0.56;
const HIMNO = { archivo: "sonidos/himno-frase-final.wav", segundos: 7.14, bajoVoz: 3 };
// La frase final del Himno entra 3 s antes de que termine la voz
export const himnoDesde = (voz: VozEditada) => duracionVoz(voz) - Math.round(HIMNO.bajoVoz * FPS);
// Hasta el final de la voz, del cierre del sol y del Himno
export const duracionConCierre = (voz: VozEditada, datina: number, velocidadCierre: number) =>
  Math.max(duracionVoz(voz), datina + Math.ceil(DURACION_CIERRE_SOL / velocidadCierre), himnoDesde(voz) + Math.ceil(HIMNO.segundos * FPS));

// caja-dato (la marimba de NatalidadCompleto) desde el segundo video del petróleo, 13/12/2026: suena con cada cifra grande
export type Efecto = { archivo: "papel" | "lapiz" | "tick-dato" | "whoosh-camara" | "tecla" | "caja-dato"; desde: number; volumen: number };
// Los efectos tienen que oírse (BITACORA.md, "Comentario sobre NatalidadCompleto", punto 2): con los volúmenes de antes
// quedaban unos 20 dB debajo de la voz. El nivel los multiplica a todos sin pasar de 1. Es el mismo provisorio de
// NatalidadCompleto (la mezcla B): el autor lo elige entre las mezclas A (1), B (2,5) y C (4), y al elegirlo cambia acá
// y allá.
export const NIVEL_EFECTOS = 2.5;
// La tecla de máquina en cada palabra de un título, como en NatalidadCompleto
export const tecleo = (tiempos: number[]): Efecto[] => tiempos.map((t) => ({ archivo: "tecla", desde: t, volumen: 0.3 }));
// Un rótulo: el borde de la provincia y la caja con la cifra
export const efectosRotulo = (t0: number): Efecto[] => [
  { archivo: "lapiz", desde: t0, volumen: 0.2 },
  { archivo: "tick-dato", desde: t0 + 16, volumen: 0.35 },
];

export const SonidoVox: React.FC<{ archivo: string; voz: VozEditada; musica: IdMusica | null; efectos: Efecto[]; nivel?: number }> = ({
  archivo,
  voz,
  musica,
  efectos,
  nivel = NIVEL_EFECTOS,
}) => {
  const { fps } = useVideoConfig();
  const pieza = musica ? MUSICAS[musica] : null;
  const tramos = useMemo(() => tramosDeVoz(voz.palabras), [voz]);
  const finVoz = duracionVoz(voz);
  const desde = himnoDesde(voz);
  return (
    <>
      <Audio src={staticFile(archivo)} volume={VOLUMEN_VOZ} />
      {pieza ? (
        // un décimo del volumen de la voz, más baja mientras habla y apagada cuando entra el Himno
        <Audio src={staticFile(pieza.archivo)} volume={(c) => VOLUMEN_VOZ * volumenMusica((c / fps) * 1000, { tramos, apagarEnMs: (desde / fps) * 1000 })} />
      ) : null}
      {efectos.map((e, i) => (
        <Sequence key={i} from={e.desde} layout="none">
          <Audio src={staticFile(`sonidos/${e.archivo}.wav`)} volume={Math.min(1, e.volumen * nivel)} />
        </Sequence>
      ))}
      <Sequence from={desde} layout="none">
        <Audio
          src={staticFile(HIMNO.archivo)}
          volume={(c) => interpolate(c + desde, [desde, desde + 6, Math.max(desde + 7, finVoz), Math.max(desde + 8, finVoz + 9)], [0, 0.22, 0.22, 0.6], clamp)}
        />
      </Sequence>
    </>
  );
};
