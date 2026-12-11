// Subtítulos que siguen a la voz: bloques de 3 a 5 palabras (subtitulos-bloques.ts) sobre una franja de papel
// translúcido, con la palabra que suena marcada con un fondo sol detrás de la letra en tinta (9,2 a 1). Nunca letra
// en sol sobre el papel (1,7 a 1). Van encima de la fuente, dentro de la zona segura (zonas.tsx).
// Apagados de entrada en todos los videos (decisión del autor del 11 de diciembre de 2026): cada video los enciende
// con la prop mostrarSubtitulos. Motor v2, prompt B.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { DATINA, robotoFlex } from "./datina";
import { PAPEL } from "./papel";
import type { Bloque } from "./subtitulos-bloques";
import { contenidoSeguro } from "./zonas";

export const Subtitulos: React.FC<{
  bloques: Bloque[];
  mostrar?: boolean;
  // espacio que se deja libre encima de la línea de la fuente (yFuente), como fracción del lado corto
  sobreFuente?: number;
  marca?: "sol" | "celeste";
}> = ({ bloques, mostrar = false, sobreFuente = 0.09, marca = "sol" }) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  if (!mostrar) return null;
  const ms = (frame / fps) * 1000;
  const bloque = bloques.find((b) => ms >= b.desdeMs && ms < b.hastaMs);
  if (!bloque) return null;
  const L = Math.min(W, H);
  const zona = contenidoSeguro(W, H);
  const tam = 0.046 * L;
  // la palabra que suena: la última que ya empezó
  const sonando = bloque.palabras.reduce((k, p, i) => (ms >= p.inicioMs ? i : k), -1);
  const fondoMarca = marca === "sol" ? DATINA.sol : DATINA.celesteFuerte;
  const letraMarca = marca === "sol" ? DATINA.tinta : PAPEL;
  return (
    <div
      style={{
        position: "absolute",
        left: zona.x,
        width: zona.width,
        bottom: H - zona.yFuente + sobreFuente * L,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(249, 247, 231, 0.88)",
          borderRadius: 0.008 * L,
          padding: `${0.008 * L}px ${0.016 * L}px`,
          fontFamily: robotoFlex,
          fontWeight: 700,
          fontSize: tam,
          lineHeight: 1.25,
          color: DATINA.tinta,
          textAlign: "center",
          maxWidth: zona.width,
        }}
      >
        {bloque.palabras.map((p, i) => (
          <React.Fragment key={i}>
            {i > 0 ? " " : null}
            <span
              style={{
                backgroundColor: i === sonando ? fondoMarca : "transparent",
                color: i === sonando ? letraMarca : DATINA.tinta,
                borderRadius: 0.004 * L,
                padding: `0 ${0.006 * L}px`,
                margin: `0 ${-0.006 * L}px`,
              }}
            >
              {p.texto}
            </span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
