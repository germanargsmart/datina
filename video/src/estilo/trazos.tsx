// Trazos a mano: subrayado, recuadro, tachado y círculo, dibujados con roughjs y trazados con evolvePath de
// @remotion/paths. Roughjs usa Math.random si no recibe semilla, y Remotion dibuja cuadros en paralelo: por eso la
// semilla va siempre, y si el trazo hierve, cambia con hervido() (reloj.ts), igual en todos los cuadros de una pose.
//
// El sol (#f6b40e) sobre el papel da 1,7 a 1 de contraste: sirve como marcador detrás de texto en tinta, nunca como
// color de texto. Para eso, `marcador`: trazo ancho y translúcido que se pone debajo del texto.
import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { evolvePath } from "@remotion/paths";
import rough from "roughjs";
import { DATINA } from "./datina";
import { enPoses, hervido } from "./reloj";

export type TipoTrazo = "subrayado" | "recuadro" | "tachado" | "circulo";

const COLORES = { sol: DATINA.sol, celeste: DATINA.celesteFuerte } as const;

const generador = rough.generator();

export const TrazoMarcador: React.FC<{
  tipo: TipoTrazo;
  // caja en px del cuadro: lo que se subraya, recuadra, tacha o rodea
  x: number;
  y: number;
  ancho: number;
  alto: number;
  color?: keyof typeof COLORES;
  desde: number; // cuadro en que empieza a dibujarse
  duracion?: number; // cuadros que tarda en dibujarse
  grosor?: number; // fracción del lado corto
  semilla?: number;
  hierve?: boolean; // la forma cambia apenas cada 3 cuadros, como dibujada a mano en cada pose
  marcador?: boolean; // trazo ancho y translúcido, para poner debajo de un texto
}> = ({
  tipo,
  x,
  y,
  ancho,
  alto,
  color = "celeste",
  desde,
  duracion = 12,
  grosor = 0.006,
  semilla = 1,
  hierve = false,
  marcador = false,
}) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const f = enPoses(frame, fps);
  if (f < desde) return null;
  const progreso = interpolate(f, [desde, desde + duracion], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const ancho_trazo = (marcador ? 0.045 : grosor) * L;
  const opciones = {
    // con semilla 0 (o sin semilla) roughjs usa Math.random: siempre 1 o más
    seed: Math.max(1, Math.round(semilla)) + (hierve ? hervido(frame, 3) : 0),
    roughness: marcador ? 0.6 : 1.3,
    bowing: 1.2,
    stroke: COLORES[color],
    strokeWidth: ancho_trazo,
    disableMultiStroke: marcador,
    preserveVertices: false,
  };
  const margen = 0.02 * L;
  const dibujo =
    tipo === "subrayado"
      ? generador.line(x, y + alto + margen * 0.4, x + ancho, y + alto + margen * 0.2, opciones)
      : tipo === "tachado"
        ? generador.line(x - margen * 0.3, y + alto * 0.55, x + ancho + margen * 0.3, y + alto * 0.45, opciones)
        : tipo === "recuadro"
          ? generador.rectangle(x - margen, y - margen, ancho + 2 * margen, alto + 2 * margen, opciones)
          : generador.ellipse(x + ancho / 2, y + alto / 2, ancho + 3 * margen, alto + 3 * margen, opciones);
  const caminos = generador.toPaths(dibujo);
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      {caminos.map((c, i) => {
        // con doble trazo, el segundo arranca un poco después
        const p = Math.max(0, Math.min(1, progreso * (1 + 0.25 * i) - 0.25 * i));
        if (p <= 0) return null;
        const { strokeDasharray, strokeDashoffset } = evolvePath(p, c.d);
        return (
          <path
            key={i}
            d={c.d}
            fill="none"
            stroke={c.stroke}
            strokeWidth={c.strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            opacity={marcador ? 0.85 : 1}
          />
        );
      })}
    </svg>
  );
};
