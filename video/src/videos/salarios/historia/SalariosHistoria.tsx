// "¿Dónde se gana más en un empleo privado registrado?", el video largo del guion
// video/guiones/salarios-donde-se-gana-mas.md: vertical 1080x1920, 30 cuadros por segundo, 73 segundos.
import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { enPoses } from "../../../estilo/reloj";
import { Cuadricula, Papel } from "../../../estilo/papel";
import { CierreSol, DURACION_CIERRE_SOL } from "../../../estilo/datina";
import { ActoMapa, DURACION_ACTO_MAPA } from "./ActoMapa";
import { ActoFuente, ActoJurisdicciones, ActoTiempo, DURACION_ACTO_JURISDICCIONES, DURACION_ACTO_TIEMPO } from "./ActosPapel";

const PANEL = 30; // transición del mapa al papel (T8)
const FUENTE = 120; // la fuente sola, antes del cierre
const INICIO = {
  panel: DURACION_ACTO_MAPA,
  jurisdicciones: DURACION_ACTO_MAPA + PANEL,
  tiempo: DURACION_ACTO_MAPA + PANEL + DURACION_ACTO_JURISDICCIONES,
  fuente: DURACION_ACTO_MAPA + PANEL + DURACION_ACTO_JURISDICCIONES + DURACION_ACTO_TIEMPO,
};
const INICIO_CIERRE = INICIO.fuente + FUENTE;
export const DURACION_SALARIOS_HISTORIA = INICIO_CIERRE + DURACION_CIERRE_SOL;

// T8: un panel de papel sube desde abajo, translúcido al principio, y tapa el mapa (claves de la familia E)
const PanelPapel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const f = enPoses(frame, fps);
  const borde = interpolate(f, [0, 1, 5, 7, 9, 11, 15, 17, 19, 21, 25, 27, 29, 30], [1, 0.84, 0.7, 0.59, 0.5, 0.41, 0.34, 0.27, 0.21, 0.16, 0.11, 0.065, 0.027, 0], {
    extrapolateRight: "clamp",
  });
  const opacidad = interpolate(f, [0, 24], [0.45, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ translate: `0px ${borde * H}px`, opacity: opacidad }}>
      <Papel />
      <Cuadricula W={W} H={H} />
    </AbsoluteFill>
  );
};

export const SalariosHistoria: React.FC = () => (
  <AbsoluteFill>
    <Sequence durationInFrames={INICIO.jurisdicciones}>
      <ActoMapa />
    </Sequence>
    <Sequence from={INICIO.panel} durationInFrames={PANEL}>
      <PanelPapel />
    </Sequence>
    <Sequence from={INICIO.jurisdicciones} durationInFrames={DURACION_ACTO_JURISDICCIONES}>
      <ActoJurisdicciones />
    </Sequence>
    <Sequence from={INICIO.tiempo} durationInFrames={DURACION_ACTO_TIEMPO}>
      <ActoTiempo />
    </Sequence>
    <Sequence from={INICIO.fuente}>
      <ActoFuente />
    </Sequence>
    <Sequence from={INICIO_CIERRE}>
      <CierreSol />
    </Sequence>
  </AbsoluteFill>
);
