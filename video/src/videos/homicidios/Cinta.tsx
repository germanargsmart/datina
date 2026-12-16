// La cinta de peligro: su largo es el dato. Se estira desde la izquierda y, cuando la cifra baja, se corta y el pedazo que sobra cae.
// Reemplaza al círculo de luz (26 de diciembre de 2026: "la parte de tipo sol o circulo amarillo lo estoy usando en otro video").
import React from "react";
import { interpolate } from "remotion";
import { DATINA } from "../../estilo/datina";
import { CREMA, saira, textura } from "../comercio-afiches/materiales";
import { azar, tope, tramo } from "./ganchos/comun";

const NEGRO = "#0a0b0d";
const Cuerpo: React.FC<{ largo: number; alto: number; color: string; texto?: string; id: string }> = ({ largo, alto, color, texto, id }) => {
  const b = texto ? alto * 0.17 : alto; // con texto, las rayas van en los dos bordes. Sin texto, en toda la cinta
  const paso = texto ? alto * 0.36 : alto * 0.95;
  const n = Math.ceil(largo / paso) + 3;
  const rayas = (y: number) => Array.from({ length: n }, (_, i) => { const x = (i - 1) * paso; return `M${x} ${y + b}l${b} ${-b}h${paso / 2}l${-b} ${b}z`; }).join("");
  const t = alto * 0.74;
  const cada = (texto?.length ?? 1) * t * 0.43 + alto * 0.35;
  return (
    <g>
      <rect width={largo} height={alto} fill={color} />
      <path d={texto ? rayas(0) + rayas(alto - b) : rayas(0)} fill={NEGRO} />
      {texto ? Array.from({ length: Math.max(1, Math.floor((largo + alto * 0.35) / cada)) }, (_, i) => <text key={i} x={alto * 0.18 + i * cada} y={alto * 0.755} fontFamily={saira} fontWeight={900} fontSize={t} fill={NEGRO}>{texto}</text>) : null}
      <linearGradient id={`${id}-luz`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.35} /><stop offset="0.3" stopColor="#fff" stopOpacity={0} /><stop offset="0.7" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.4} /></linearGradient>
      <rect width={largo} height={alto} fill={`url(#${id}-luz)`} />
      {[0.13, 0.37, 0.62, 0.86].map((k, i) => { const x = k * 838; const w = 26 + 14 * i; return <path key={k} d={`M${x} 0l${w} 0l${-w * 1.6} ${alto}l${-w * 0.5} 0z`} fill={i % 2 ? "#fff" : "#000"} opacity={i % 2 ? 0.22 : 0.16} />; })}
      <image href={textura("gasto.png")} width={900} height={alto} preserveAspectRatio="xMidYMid slice" opacity={0.3} style={{ mixBlendMode: "multiply" }} />
    </g>
  );
};
// El borde roto, siempre igual para la misma cinta
const borde = (id: string, x: number, alto: number) => Array.from({ length: 9 }, (_, i) => [x + (i % 2 ? 1 : -1) * azar(`${id}${i}`, 0.02, 0.1) * Math.min(alto, 150), (i * alto) / 8]);

type P = { id: string; f: number; x?: number; y: number; alto: number; largo: number; en: number; corta?: number; queda?: number; color?: string; texto?: string; estira?: number };
export const Cinta: React.FC<P> = ({ id, f, x = 64, y, alto, largo, en, corta = Infinity, queda = largo, color = DATINA.sol, texto, estira = 7 }) => {
  if (f < en) return null;
  const rota = f >= corta;
  const l = largo * tramo(f, en - 1, en + estira);
  // Tironea antes de cortarse, y lo que queda vibra después
  const tension = f < corta && f > corta - 12 ? ((f - corta + 12) / 12) * 5 * Math.sin(f * 2.6) : 0;
  const vibra = rota ? 16 * Math.exp(-(f - corta) / 5) * Math.sin((f - corta) * 1.5) : 9 * Math.exp(-(f - en - estira) / 5) * Math.sin(f * 1.4) * (f > en + estira ? 1 : 0);
  const punta = borde(id, queda, alto);
  const s = (f - corta) / 30;
  const cuerpo = <Cuerpo largo={largo} alto={alto} color={color} texto={texto} id={id} />;
  return (
    <g transform={`translate(${x} ${y + tension})`}>
      <clipPath id={`${id}-a`}><path d={rota ? `M0 0L${punta.map((p) => p.join(" ")).join("L")}L0 ${alto}z` : `M0 0H${l}V${alto}H0z`} /></clipPath>
      {rota ? <path d={`M${queda} 3H${largo}V${alto - 3}H${queda}`} fill="none" stroke={CREMA} strokeWidth={4} strokeDasharray="18 14" opacity={0.75 * tramo(f, corta + 3, corta + 10)} /> : null}
      <g transform={`rotate(${vibra * 0.12})`}><g clipPath={`url(#${id}-a)`}>{cuerpo}</g></g>
      {rota && s < 1.3 ? (
        <g transform={`translate(${120 * s} ${-180 * s + 2300 * s * s}) rotate(${interpolate(s, [0, 1.3], [0, 75], tope)} ${queda} ${alto / 2})`}>
          <clipPath id={`${id}-b`}><path d={`M${largo} 0L${punta.map((p) => p.join(" ")).join("L")}L${largo} ${alto}z`} /></clipPath>
          <g clipPath={`url(#${id}-b)`}>{cuerpo}</g>
        </g>
      ) : null}
    </g>
  );
};
