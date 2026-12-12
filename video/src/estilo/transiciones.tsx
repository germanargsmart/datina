// Transiciones compartidas entre videos.
import React from "react";
import { AbsoluteFill, random, useVideoConfig } from "remotion";

// Borde rasgado de una hoja que entra desde la derecha: polígono en porcentajes con el lado izquierdo dentado.
// La semilla "rasgado" es la de Natalidad40: con otra, el borde cambia.
export const bordeRasgado = (semilla = "rasgado") => {
  const pts: string[] = ["100% 0%", "100% 100%"];
  for (let i = 40; i >= 0; i--) pts.push(`${(random(`${semilla}-${i}`) * 1.4).toFixed(2)}% ${(i * 2.5).toFixed(2)}%`);
  return `polygon(${pts.join(", ")})`;
};
const BORDE = bordeRasgado();

// Cambio de escena con una hoja de papel rasgado que entra desde la derecha y tapa la anterior (video/BITACORA.md, "Video con voz", punto 11).
// `progreso` va de 0 (la hoja nueva todavía afuera) a 1 (ya tapó la anterior), con la curva que elija cada video.
// `anterior` es la hoja que queda debajo y `children`, la que entra, cada una con su papel.
export const HojaQueEntra: React.FC<{ progreso: number; anterior?: React.ReactNode; children: React.ReactNode }> = ({
  progreso,
  anterior,
  children,
}) => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const entrando = progreso < 1;
  return (
    <>
      {entrando ? anterior : null}
      <AbsoluteFill
        style={{
          translate: `${(1 - progreso) * 1.04 * W}px 0px`,
          filter: entrando ? `drop-shadow(${-0.01 * L}px 0 ${0.015 * L}px rgba(0,0,0,0.3))` : undefined,
        }}
      >
        {/* el recorte va adentro: si fuera en la misma capa que la sombra, la cortaría */}
        <AbsoluteFill style={{ clipPath: entrando ? BORDE : undefined }}>{children}</AbsoluteFill>
      </AbsoluteFill>
    </>
  );
};
