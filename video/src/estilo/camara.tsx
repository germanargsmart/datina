// Cámara de una escena: envuelve su contenido (no el papel de fondo) y lo acerca, lo lleva a un punto o lo mece.
//
// Tres formas de acercarse, que no se mezclan:
// - `escena`: de 1 a 1 + `acercamiento` entre `desde` y `hasta`, parejo y con el cuadro real. Es la de Natalidad40
//   (3% por escena, video/BITACORA.md, "Video con voz", punto 11).
// - `ritmo`: como la mide 01-base.md, de +0,5 a +0,7% de escala por segundo, parejo y a 12 poses por segundo.
// - `quieta`: sin acercamiento. Cada video lleva al menos una escena así (01-base.md).
// Aparte, `foco` acerca hacia un punto (una provincia en un mapa) con curva suave y a 12 poses, y `vaiven` mece el
// cuadro con ruido de @remotion/noise, apenas (como mucho 0,003 del lado corto).
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { noise2D } from "@remotion/noise";
import { enPoses } from "./reloj";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type Acercamiento =
  | { modo: "escena"; desde: number; hasta: number; acercamiento?: number }
  | { modo: "ritmo"; desde: number; porSegundo?: number }
  | { modo: "quieta" };

export type Foco = { x: number; y: number; zoom: number; desde: number; duracion?: number };

export const CamaraEditorial: React.FC<{
  acercamiento?: Acercamiento;
  foco?: Foco;
  vaiven?: number; // fracción del lado corto, hasta 0,003
  semilla?: string;
  children: React.ReactNode;
}> = ({ acercamiento = { modo: "quieta" }, foco, vaiven = 0, semilla = "camara", children }) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);

  let escala = 1;
  if (acercamiento.modo === "escena") {
    const { desde, hasta, acercamiento: cuanto = 0.03 } = acercamiento;
    escala = 1 + cuanto * interpolate(frame, [desde, hasta], [0, 1], clamp);
  } else if (acercamiento.modo === "ritmo") {
    const { desde, porSegundo = 0.006 } = acercamiento;
    escala = 1 + porSegundo * (Math.max(0, enPoses(frame, fps) - desde) / fps);
  }

  const style: React.CSSProperties = { scale: String(escala) };

  if (foco) {
    const { x, y, zoom, desde, duracion = 18 } = foco;
    const k = interpolate(enPoses(frame, fps), [desde, desde + duracion], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    // acercarse a (x, y) es escalar con ese punto como centro y después llevarlo al centro del cuadro
    style.transformOrigin = `${x}px ${y}px`;
    style.scale = String(escala * (1 + (zoom - 1) * k));
    style.translate = `${(W / 2 - x) * k}px ${(H / 2 - y) * k}px`;
  }

  if (vaiven > 0) {
    const amplitud = Math.min(vaiven, 0.003) * L;
    const t = enPoses(frame, fps) / fps;
    const dx = noise2D(`${semilla}-x`, t * 0.4, 0) * amplitud;
    const dy = noise2D(`${semilla}-y`, 0, t * 0.4) * amplitud;
    const [tx, ty] = (style.translate as string | undefined)?.split(" ").map((v) => parseFloat(v)) ?? [0, 0];
    style.translate = `${tx + dx}px ${ty + dy}px`;
  }

  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};
