// Los productos de los dos reels de comercio exterior, dibujados por código: cada uno en una caja de 100 de lado con el
// centro en (0, 0). Colores de REGLAS.md: celestes, sol, tinta y papel. Sin naranja (es de las personas) ni rojo.
import React from "react";
import { REEL } from "../pbi-reels/sistema";

const T = REEL.tinta;
const trazo = { stroke: T, strokeWidth: 5, strokeLinejoin: "round", strokeLinecap: "round" } as const;

// Una vaina de soja con tres porotos
const Soja: React.FC = () => (
  <g transform="rotate(-38)">
    <path d="M-47 0 C-40 -22 -24 -19 -16 -15 C-8 -24 8 -24 16 -15 C24 -19 40 -22 47 0 C40 22 24 19 16 15 C8 24 -8 24 -16 15 C-24 19 -40 22 -47 0 Z" fill={REEL.sol} {...trazo} />
    {[-27, 0, 27].map((x) => (
      <circle key={x} cx={x} cy={0} r={9.5} fill={REEL.papel} {...trazo} strokeWidth={4} />
    ))}
  </g>
);
// Porotos sueltos
const Poroto: React.FC = () => (
  <g>
    {[
      [-17, 12],
      [17, 14],
      [0, -16],
    ].map(([x, y]) => (
      <g key={x}>
        <circle cx={x} cy={y} r={16} fill={REEL.sol} {...trazo} />
        <path d={`M${x - 6} ${y - 3} Q${x} ${y + 4} ${x + 6} ${y - 3}`} fill="none" {...trazo} strokeWidth={4} />
      </g>
    ))}
  </g>
);
// Una bolsa de harina
const Harina: React.FC = () => (
  <g>
    <path d="M-25 -30 Q-36 6 -32 38 Q0 46 32 38 Q36 6 25 -30 Z" fill={REEL.papel} {...trazo} />
    <path d="M-25 -30 Q-30 -42 -20 -44 Q0 -36 20 -44 Q30 -42 25 -30 Q0 -22 -25 -30 Z" fill={REEL.papel} {...trazo} />
    <circle cx={0} cy={9} r={14} fill={REEL.sol} {...trazo} strokeWidth={4} />
  </g>
);
// Una botella de aceite
const Aceite: React.FC = () => (
  <g>
    <rect x={-9} y={-47} width={18} height={13} rx={3} fill={REEL.azul} {...trazo} />
    <path d="M-8 -34 H8 V-22 Q23 -14 23 2 V38 Q23 45 16 45 H-16 Q-23 45 -23 38 V2 Q-23 -14 -8 -22 Z" fill={REEL.sol} {...trazo} />
    <rect x={-23} y={5} width={46} height={22} fill={REEL.papel} {...trazo} strokeWidth={4} />
  </g>
);
// Un barril de petróleo, con su gota
const Barril: React.FC = () => (
  <g>
    <path d="M-31 -36 V36 Q0 50 31 36 V-36 Z" fill={REEL.celeste} {...trazo} />
    <ellipse cx={0} cy={-36} rx={31} ry={10} fill={REEL.celesteSuave} {...trazo} />
    <path d="M-31 -14 Q0 -1 31 -14 M-31 18 Q0 31 31 18" fill="none" {...trazo} strokeWidth={4} />
    <path d="M0 -9 Q12 7 0 14 Q-12 7 0 -9 Z" fill={T} />
  </g>
);
// Una camioneta de costado
const Camioneta: React.FC = () => (
  <g>
    <path d="M-47 14 V-6 H-4 V-25 Q-4 -29 0 -29 H18 Q22 -29 24 -25 L33 -7 Q46 -5 47 4 V14 Z" fill={REEL.papel} {...trazo} />
    <path d="M4 -8 V-20 H16 L23 -8 Z" fill={REEL.celeste} {...trazo} strokeWidth={4} />
    {[-27, 27].map((x) => (
      <g key={x}>
        <circle cx={x} cy={16} r={12} fill={T} />
        <circle cx={x} cy={16} r={5} fill={REEL.celesteSuave} />
      </g>
    ))}
  </g>
);
// Un lingote en perspectiva
const Lingote: React.FC = () => (
  <g>
    <path d="M-44 26 L-34 -8 H14 L24 26 Z" fill={REEL.sol} {...trazo} />
    <path d="M-34 -8 L-14 -26 H30 L14 -8 Z" fill={REEL.papel} {...trazo} />
    <path d="M14 -8 L30 -26 L44 4 L24 26 Z" fill={REEL.sol} {...trazo} />
    <path d="M-22 10 H4" fill="none" {...trazo} strokeWidth={4} />
  </g>
);
// Una vaca de costado
const Vaca: React.FC = () => (
  <g>
    <path
      d="M-44 -22 Q-40 -27 -30 -26 H16 Q22 -26 25 -30 L21 -37 L30 -34 L37 -38 L37 -31 Q48 -24 47 -15 Q45 -9 36 -10 Q32 -4 30 6 Q29 12 27 14 V38 H18 V17 Q4 22 -14 16 L-17 38 H-26 L-27 15 L-31 38 H-40 V2 Q-44 -8 -43 -18 L-47 8"
      fill={T}
      stroke={T}
      strokeWidth={3}
      strokeLinejoin="round"
    />
    <path d="M-28 -18 Q-14 -24 -10 -13 Q-13 -2 -25 -5 Q-35 -8 -28 -18 Z M4 -14 Q14 -20 19 -10 Q18 2 9 1 Q-2 -2 4 -14 Z" fill={REEL.papel} />
  </g>
);

const ICONOS = { soja: Soja, poroto: Poroto, harina: Harina, aceite: Aceite, barril: Barril, camioneta: Camioneta, lingote: Lingote, vaca: Vaca };
export type IdIcono = keyof typeof ICONOS;
export const Icono: React.FC<{ id: IdIcono; x: number; y: number; lado: number; opacidad?: number }> = ({ id, x, y, lado, opacidad = 1 }) => {
  const Dibujo = ICONOS[id];
  return (
    <g transform={`translate(${x} ${y}) scale(${lado / 100})`} opacity={opacidad}>
      <Dibujo />
    </g>
  );
};
